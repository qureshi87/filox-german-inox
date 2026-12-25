import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { createClient as createServerSupabase } from "@/lib/supabase/server";

const ALLOWED_ADMIN_EMAIL = "filoxgermaninox@gmail.com";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email?.trim().toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    return NextResponse.json(
      { error: "STRIPE_SECRET_KEY is missing. Add it in .env.local." },
      { status: 500 },
    );
  }

  const { orderId } = await request.json();
  if (!orderId) {
    return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", String(orderId))
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: "Order not found." },
      { status: 404 },
    );
  }

  const collected = await supabase
    .from("payments")
    .select("amount_paid,payment_status")
    .eq("order_id", String(orderId));
  const paid = (collected.data ?? [])
    .filter((payment) =>
      payment.payment_status === "paid" ||
      payment.payment_status === "partial",
    )
    .reduce((sum, payment) => sum + Number(payment.amount_paid || 0), 0);
  const balance = Math.max(Number(order.total_amount || 0) - paid, 0);
  if (balance <= 0) {
    return NextResponse.json(
      { error: "This order is already fully paid." },
      { status: 400 },
    );
  }

  const stripe = new Stripe(secretKey);
  const origin = request.nextUrl.origin;
  const currency = String(order.currency || "MXN").toLowerCase();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: order.email?.includes("@") ? order.email : undefined,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: Math.round(balance * 100),
          product_data: {
            name: String(order.product_name || "FILOX order"),
            metadata: {
              sku: String(order.product_sku || ""),
              order_no: String(order.order_no),
            },
          },
        },
      },
    ],
    metadata: {
      order_id: String(order.id),
      order_no: String(order.order_no),
    },
    success_url: `${origin}/admin/dashboard?payment=success&order=${encodeURIComponent(order.order_no)}`,
    cancel_url: `${origin}/admin/dashboard?payment=cancelled&order=${encodeURIComponent(order.order_no)}`,
  });

  if (!session.url) {
    return NextResponse.json(
      { error: "Stripe did not return a checkout URL." },
      { status: 502 },
    );
  }

  const existingPayment = await supabase
    .from("payments")
    .select("id")
    .eq("order_id", String(order.id))
    .limit(1)
    .maybeSingle();
  const paymentPayload = {
    order_id: String(order.id),
    payment_method: "online_card",
    amount_paid: 0,
    currency: String(order.currency || "MXN"),
    payment_status: "unpaid",
    transaction_ref: session.id,
    payment_link_url: session.url,
  };
  if (existingPayment.data?.id) {
    await supabase
      .from("payments")
      .update(paymentPayload)
      .eq("id", existingPayment.data.id);
  } else {
    await supabase.from("payments").insert(paymentPayload);
  }

  return NextResponse.json({ url: session.url });
}
