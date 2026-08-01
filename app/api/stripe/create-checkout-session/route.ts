import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import PromoCode from "@/models/PromoCode";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-06-24.dahlia",
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      items, // [{ productId, quantity, size, variant }]
      shippingAddress,
      guest, // { name, phone, email } | undefined
      promoCode,
      customerEmail,
    } = body;

    if (!items?.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    await dbConnect();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || null;

    if (!userId && (!guest?.name || !guest?.phone)) {
      return NextResponse.json(
        { error: "Guest details required" },
        { status: 400 }
      );
    }

    // ---------- Rebuild prices & stock check on the server ----------
    let totalAmount = 0;
    const orderItemsSnapshot: any[] = [];
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }

      const quantity = Math.max(1, Math.min(item.quantity || 1, 10));

      const variant = product.variants.find(
        (v: any) => v.color === item.variant?.color
      );
      if (!variant) {
        return NextResponse.json(
          { error: "Variant not found" },
          { status: 400 }
        );
      }

      const sizeObj = variant.sizes.find((s: any) => s.size === item.size);
      if (!sizeObj) {
        return NextResponse.json({ error: "Size not found" }, { status: 400 });
      }

      if (sizeObj.stock < quantity) {
        return NextResponse.json(
          {
            error: `Only ${sizeObj.stock} left in stock for ${product.name}`,
          },
          { status: 400 }
        );
      }

      const price = product.discountedPrice || product.originalPrice;
      totalAmount += price * quantity;

      orderItemsSnapshot.push({
        productId: product._id.toString(),
        slug: product.slug,
        name: product.name,
        price,
        originalPrice: product.originalPrice,
        quantity,
        size: item.size,
        variant: {
          color: item.variant?.color || null,
          image: product.primaryImage?.url || null,
        },
      });

      lineItems.push({
        price_data: {
          currency: "eur",
          product_data: {
            name: `${product.name} (${item.size}${
              item.variant?.color ? ` / ${item.variant.color}` : ""
            })`,
            images: product.primaryImage?.url
              ? [product.primaryImage.url]
              : [],
          },
          unit_amount: Math.round(price * 100),
        },
        quantity,
      });
    }

    // ---------- Apply promo ----------
    let discountAmount = 0;
    let appliedPromoCode: string | null = null;
    let finalAmount = totalAmount;

    if (promoCode) {
      const promo = await PromoCode.findOne({
        code: promoCode.toUpperCase().trim(),
      });

      if (promo?.active) {
        const now = new Date();
        const isStarted = !promo.startDate || now >= promo.startDate;
        const isNotExpired = !promo.expiryDate || now <= promo.expiryDate;
        const hasUsage = promo.usedCount < promo.usageLimit;

        if (
          isStarted &&
          isNotExpired &&
          hasUsage &&
          totalAmount >= (promo.minimumOrderAmount || 0)
        ) {
          if (promo.discountType === "percentage") {
            discountAmount = (totalAmount * promo.discountValue) / 100;
            if (
              promo.maximumDiscount &&
              discountAmount > promo.maximumDiscount
            ) {
              discountAmount = promo.maximumDiscount;
            }
          } else {
            discountAmount = promo.discountValue;
          }
          finalAmount = Math.max(0, totalAmount - discountAmount);
          appliedPromoCode = promo.code;
        }
      }
    }

    if (finalAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    if (finalAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    // ---------- Create a one-time Stripe coupon for the promo (if any) ----------
    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;

    if (discountAmount > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: Math.round(discountAmount * 100), // in cents
        currency: "eur",
        duration: "once",
        name: appliedPromoCode ? `Promo: ${appliedPromoCode}` : "Promo discount",
      });

      discounts = [{ coupon: coupon.id }];
    }

    // ---------- Metadata (keep under Stripe limits) ----------
    const metadata: Record<string, string> = {
      userId: userId || "",
      promoCode: appliedPromoCode || "",
      discountAmount: String(discountAmount),
      totalAmount: String(totalAmount),
      paidAmount: String(finalAmount),
      shippingAddress: JSON.stringify(shippingAddress),
      guest: guest ? JSON.stringify(guest) : "",
      items: JSON.stringify(
        orderItemsSnapshot.map((i) => ({
          p: i.productId,
          q: i.quantity,
          s: i.size,
          c: i.variant?.color || "",
          pr: i.price,
        }))
      ),
    };

    // ---------- Create Stripe session ----------
    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: lineItems,
      discounts, // ← this makes Stripe deduct the promo on the payment page
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/order-success/{CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cart`,
      metadata,
      customer_email: customerEmail || guest?.email || undefined,
      billing_address_collection: "required",
      phone_number_collection: {
        enabled: true,
      },
      shipping_address_collection: {
        allowed_countries: ["IN", "GB", "US", "DE", "FR"],
      },
    });

    return NextResponse.json({ url: stripeSession.url });
  } catch (error: any) {
    console.error("Stripe Checkout Error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}