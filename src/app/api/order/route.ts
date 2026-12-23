import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const receiver = process.env.CONTACT_RECEIVER_EMAIL?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is missing in .env.local." },
        { status: 500 },
      );
    }

    if (!receiver) {
      return NextResponse.json(
        { error: "CONTACT_RECEIVER_EMAIL is missing in .env.local." },
        { status: 500 },
      );
    }

    const body = await req.json();
    const {
      name,
      phone,
      city,
      note,
      productName,
      quantity,
      unitPrice,
      total,
    } = body ?? {};

    if (!name || !phone || !productName) {
      return NextResponse.json(
        { error: "Name, phone, and product are required." },
        { status: 400 },
      );
    }

    const resend = new Resend(apiKey);
    const parsedQty = Number(quantity);
    const qty =
      Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : 1;
    const safeSubjectProduct = String(productName)
      .replace(/[\r\n]+/g, " ")
      .trim();

    const { data, error } = await resend.emails.send({
      from: "Filox Website <onboarding@resend.dev>",
      to: [receiver],
      subject: `New Inquiry: ${safeSubjectProduct} (Qty: ${qty})`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
          <h2>New Order / Inquiry from FILOX German Inox</h2>
          <p><strong>Product:</strong> ${escapeHtml(String(productName))}</p>
          <p><strong>Quantity:</strong> ${qty}</p>
          ${unitPrice ? `<p><strong>Unit Price:</strong> ${escapeHtml(String(unitPrice))}</p>` : ""}
          <p><strong>Estimated Total:</strong> ${escapeHtml(String(total ?? "-"))}</p>
          <hr />
          <p><strong>Name:</strong> ${escapeHtml(String(name))}</p>
          <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(String(phone))}</p>
          <p><strong>City:</strong> ${escapeHtml(String(city || "Not provided"))}</p>
          <p><strong>Note:</strong> ${escapeHtml(String(note || "None"))}</p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend API error:", error);
      return NextResponse.json(
        { error: error.message || "Resend rejected the email." },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err) {
    console.error("Order route error:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to send email.",
      },
      { status: 500 },
    );
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}