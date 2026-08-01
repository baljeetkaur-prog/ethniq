import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import Product from "@/models/Product";
import PromoCode from "@/models/PromoCode";
import Cart from "@/models/Cart";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-06-24.dahlia",
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Invalid Signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    await dbConnect();

    const session = event.data.object as Stripe.Checkout.Session;

    // ---------- Idempotency: already created for this session? ----------
    const existing = await Order.findOne({
      "paymentDetails.stripeSessionId": session.id,
    });
    if (existing) {
      return NextResponse.json({ received: true });
    }

    // ---------- Payment details ----------
    const paymentIntent = await stripe.paymentIntents.retrieve(
      session.payment_intent as string
    );

    const paymentMethod = await stripe.paymentMethods.retrieve(
      paymentIntent.payment_method as string
    );

    const charge = await stripe.charges.retrieve(
      paymentIntent.latest_charge as string
    );

    // ---------- Read metadata ----------
    const meta = session.metadata || {};

    if (!meta.items || !meta.shippingAddress) {
      console.error("Missing metadata on session:", session.id);
      return NextResponse.json({ received: true });
    }

    let itemsCompact: any[];
    let shippingAddress: any;
    let guest: any = undefined;

    try {
      itemsCompact = JSON.parse(meta.items);
      shippingAddress = JSON.parse(meta.shippingAddress);
      if (meta.guest) guest = JSON.parse(meta.guest);
    } catch (err) {
      console.error("Failed to parse metadata:", err);
      return NextResponse.json({ received: true });
    }

    const userId = meta.userId || null;

    // Expand compact items back to full shape
const orderItems = await Promise.all(
  itemsCompact.map(async (i: any) => {
    const product = await Product.findById(i.p).lean();
    return {
      productId: i.p,
      slug: product?.slug,
      name: product?.name,
      price: i.pr,
      originalPrice: product?.originalPrice ?? i.pr,
      quantity: i.q,
      size: i.s,
      variant: {
        color: i.c || null,
        image: product?.primaryImage?.url || null,
      },
    };
  })
);

    // ---------- CREATE ORDER (only after successful payment) ----------
    const order = await Order.create({
      user: userId || undefined,
      guest: userId ? undefined : guest,
      items: orderItems,
      totalAmount: Number(meta.totalAmount),
      promoCode: meta.promoCode || undefined,
      discountAmount: Number(meta.discountAmount) || 0,
      paidAmount: Number(meta.paidAmount),
      shippingAddress,
      paymentStatus: "paid",
      orderStatus: "processing",
      paymentDetails: {
        stripeSessionId: session.id,
        stripePaymentIntentId: paymentIntent.id,
        cardLast4: paymentMethod.card?.last4,
        cardBrand: paymentMethod.card?.brand,
        cardExpiryMonth: paymentMethod.card?.exp_month,
        cardExpiryYear: paymentMethod.card?.exp_year,
        paymentMethodType: paymentMethod.type,
        billingName: charge.billing_details.name,
        billingEmail: charge.billing_details.email,
        billingPhone: charge.billing_details.phone,
        billingAddress: {
          line1: charge.billing_details.address?.line1,
          line2: charge.billing_details.address?.line2,
          city: charge.billing_details.address?.city,
          state: charge.billing_details.address?.state,
          postalCode: charge.billing_details.address?.postal_code,
          country: charge.billing_details.address?.country,
        },
      },
    });

    // ---------- Clear cart ----------
    if (order.user) {
      await Cart.findOneAndUpdate(
        { user: order.user },
        { $set: { items: [] } }
      );
    }

    // ---------- Reduce stock ----------
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      const variant = product.variants.find(
        (v: any) => v.color === item.variant?.color
      );
      if (!variant) continue;

      const size = variant.sizes.find((s: any) => s.size === item.size);
      if (!size) continue;

      size.stock = Math.max(0, size.stock - item.quantity);
      product.totalStock = Math.max(0, product.totalStock - item.quantity);
      await product.save();
    }

    // ---------- Increment promo usage ----------
    if (order.promoCode) {
      await PromoCode.findOneAndUpdate(
        { code: order.promoCode },
        { $inc: { usedCount: 1 } }
      );
    }

    console.log("✅ Order created after payment:", order._id);
  }

  return NextResponse.json({ received: true });
}