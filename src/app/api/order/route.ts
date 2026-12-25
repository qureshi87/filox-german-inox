import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient as createAdminSupabase } from "@supabase/supabase-js";
import { createClient as createServerSupabase } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const receiver = process.env.CONTACT_RECEIVER_EMAIL?.trim();

    const body = await req.json();
    const {
      name,
      phone,
      city,
      note,
      productName,
      productSku,
      productId,
      quantity,
      unitPrice,
      total,
      currency,
      sendEmail = true,
    } = body ?? {};

    if (!name || !phone || !productName) {
      return NextResponse.json(
        { error: "Name, phone, and product are required." },
        { status: 400 },
      );
    }

    if (sendEmail && (!apiKey || !receiver)) {
      return NextResponse.json(
        {
          error: !apiKey
            ? "RESEND_API_KEY is missing in .env.local."
            : "CONTACT_RECEIVER_EMAIL is missing in .env.local.",
        },
        { status: 500 },
      );
    }

    const parsedQty = Number(quantity);
    const qty =
      Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : 1;
    const safeSubjectProduct = String(productName)
      .replace(/[\r\n]+/g, " ")
      .trim();
    const parsedTotal = Number(String(total ?? "").replace(/[^0-9.-]/g, ""));
    const parsedUnitPrice = Number(String(unitPrice ?? "").replace(/[^0-9.-]/g, ""));
    const totalAmount =
      Number.isFinite(parsedTotal) && parsedTotal >= 0
        ? parsedTotal
        : Number.isFinite(parsedUnitPrice) && parsedUnitPrice >= 0
          ? parsedUnitPrice * qty
          : 0;
    const orderNo = `FX-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      String(productId || ""),
    );

    let supabase;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (supabaseUrl && serviceRoleKey) {
      supabase = createAdminSupabase(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    } else {
      supabase = await createServerSupabase();
    }

    const orderPayload: Record<string, unknown> = {
      order_no: orderNo,
      buyer_name: String(name).trim(),
      company_name: "Website customer",
      country: "Not provided",
      email: String(phone).trim(),
      total_amount: totalAmount,
      currency: String(currency || "MXN").trim(),
      status: "received",
      tracking_number: null,
      product_id: isUuid ? String(productId) : null,
      product_name: safeSubjectProduct,
      product_sku: productSku ? String(productSku).trim() : null,
      quantity: qty,
      unit_price: Number.isFinite(parsedUnitPrice) ? parsedUnitPrice : null,
      phone: String(phone).trim(),
      city: String(city || "").trim(),
      note: String(note || "").trim(),
      customer_email: String(phone).includes("@") ? String(phone).trim() : null,
      customer_phone: String(phone).includes("@") ? null : String(phone).trim(),
      customer_city: String(city || "").trim(),
      customer_note: String(note || "").trim(),
    };

    let orderError: unknown = null;
    const maxInsertAttempts = Object.keys(orderPayload).length + 1;
    for (let attempt = 0; attempt < maxInsertAttempts; attempt++) {
      const result = await supabase
        .from("orders")
        .insert(orderPayload);

      if (!result.error) {
        orderError = null;
        break;
      }

      orderError = result.error;
      const errorMessage =
        typeof result.error === "object" && result.error && "message" in result.error
          ? String((result.error as { message: unknown }).message)
          : "";
      const unknownColumn = errorMessage.match(
        /Could not find the '([^']+)' column of 'orders'|column '([^']+)' of relation 'orders' does not exist/i,
      );
      const unknownColumnName = unknownColumn?.[1] || unknownColumn?.[2];
      if (!unknownColumnName) {
        console.error("Supabase order insert error:", result.error);
        const errorCode =
          typeof result.error === "object" &&
          result.error &&
          "code" in result.error
            ? String((result.error as { code: unknown }).code)
            : "";
        if (errorCode === "42501") {
          return NextResponse.json(
            {
              error:
                "Supabase blocked the order insert. Apply the public orders insert migration in the Supabase SQL editor.",
              code: errorCode,
            },
            { status: 403 },
          );
        }
        return NextResponse.json(
          {
            error: "The order could not be saved in Supabase.",
            details: errorMessage || "Unknown Supabase insert error.",
          },
          { status: 500 },
        );
      }

      if (
        ["product_name", "product_sku", "quantity", "unit_price"].includes(
          unknownColumnName,
        )
      ) {
        return NextResponse.json(
          {
            error:
              "The orders table is missing product detail columns. Run the order/payment migration before accepting orders.",
            missingColumn: unknownColumnName,
          },
          { status: 503 },
        );
      }

      delete orderPayload[unknownColumnName];
    }

    if (orderError) {
      const details =
        typeof orderError === "object" &&
        orderError !== null &&
        "message" in orderError
          ? String((orderError as { message: unknown }).message)
          : "Unknown Supabase insert error.";
      console.error("Supabase order insert retries exhausted:", orderError);
      return NextResponse.json(
        {
          error: "The order could not be saved in Supabase.",
          details,
        },
        { status: 500 },
      );
    }

    let emailId: string | undefined;
    if (sendEmail) {
      const resend = new Resend(apiKey!);
      const { data, error } = await resend.emails.send({
        from: "Filox Website <onboarding@resend.dev>",
        to: [receiver!],
        subject: `New Inquiry: ${safeSubjectProduct} (Qty: ${qty})`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
            <h2>New Order / Inquiry from FILOX German Inox</h2>
            <p><strong>Order:</strong> ${escapeHtml(orderNo)}</p>
            <p><strong>Product:</strong> ${escapeHtml(String(productName))}</p>
            <p><strong>SKU:</strong> ${escapeHtml(String(productSku || "Not provided"))}</p>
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
          {
            success: true,
            savedToSupabase: true,
            warning: "Order saved, but the email could not be sent.",
          },
          { status: 200 },
        );
      }
      emailId = data?.id;
    }

    return NextResponse.json({
      success: true,
      orderNo,
      emailId,
    });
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