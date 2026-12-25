import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!secretKey || !webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Stripe or Supabase webhook configuration is missing." },
      { status: 500 },
    );
  }

  const stripe = new Stripe(secretKey);
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      signature,
      webhookSecret,
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid webhook." },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;
    if (orderId) {
      const supabase = createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const amountPaid = Number(session.amount_total || 0) / 100;
      const existing = await supabase
        .from("payments")
        .select("id")
        .eq("order_id", orderId)
        .limit(1)
        .maybeSingle();
      const paymentPayload = {
        order_id: orderId,
        payment_method: "online_card",
        amount_paid: amountPaid,
        currency: (session.currency || "mxn").toUpperCase(),
        payment_status: "paid",
        transaction_ref: session.payment_intent
          ? String(session.payment_intent)
          : session.id,
        paid_at: new Date().toISOString(),
      };
      if (existing.data?.id) {
        await supabase
          .from("payments")
          .update(paymentPayload)
          .eq("id", existing.data.id);
      } else {
        await supabase.from("payments").insert(paymentPayload);
      }
    }
  }

  return NextResponse.json({ received: true });
}
