import { NextResponse } from "next/server";
import { brand } from "@/config/brand";
import { catalogProducts } from "@/data/catalog";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

async function notifyChatStart(params: {
  sessionId: string;
  lang: string;
  userMessage: string;
  reply: string;
}) {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
  if (!resendKey) return;

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [brand.email],
        subject: `Filox Assistant Chat Alert (${params.sessionId.slice(0, 8)})`,
        text: [
          `Session: ${params.sessionId}`,
          `Language: ${params.lang}`,
          "",
          `Visitor: ${params.userMessage}`,
          `Filox Assistant Reply: ${params.reply}`,
        ].join("\n"),
      }),
    });
  } catch (err) {
    console.error("Resend email alert failed:", err);
  }
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in environment variables." },
        { status: 500 },
      );
    }

    const body = await req.json();
    const messages = (body?.messages ?? []) as ChatMessage[];
    const lang = String(body?.lang ?? "es");
    const sessionId = String(body?.sessionId ?? "unknown");

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages are required." },
        { status: 400 },
      );
    }

    const catalogSummary = catalogProducts
      .map(
        (p) =>
          `- ${p.name}: ${p.description} (Est. ${p.priceMxn} ${brand.currency})`,
      )
      .join("\n");

    const systemInstruction = `
You are Filox Assistant, the helpful, professional B2B sales assistant for FILOX German Inox (dental & surgical instruments supplier).
Manufacturing: Sialkot, Pakistan.
Office & Sales: Chihuahua, Mexico (CP 31000).
WhatsApp: ${brand.whatsappDisplay}
Email: ${brand.email}

Rules:
1. Reply in the same language the customer uses (Mexican Spanish, English, or Urdu/Roman Urdu). Default preference when ambiguous: ${lang === "en" ? "English" : "Mexican Spanish"}.
2. Keep answers concise, polite, and helpful (2–4 sentences usually).
3. Use the catalog below to answer product and estimated MXN price questions. Remind customers that prices are estimates only and final pricing/shipping is confirmed by our team.
4. For orders, bulk/OEM quotes, or urgent questions, direct them to click the quote button or contact us on WhatsApp (${brand.whatsappDisplay}) or Email (${brand.email}).

Product Catalog:
${catalogSummary}
    `.trim();

    const contents = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
        }),
      },
    );

    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini API error:", response.status, data);
      return NextResponse.json(
        { error: data?.error?.message || "Gemini API error." },
        { status: 502 },
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I could not generate a response. Please contact us on WhatsApp.";

    const userCount = messages.filter((m) => m.role === "user").length;
    const lastUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    if (userCount === 1 && lastUserMessage) {
      await notifyChatStart({
        sessionId,
        lang,
        userMessage: lastUserMessage,
        reply,
      });
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Chat route error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat request failed." },
      { status: 500 },
    );
  }
}
