import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import PromoCode from "@/models/PromoCode";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const { code, subtotal } = await req.json();

    if (!code) {
      return NextResponse.json({
        success: false,
        message: "Please enter a promo code.",
      });
    }

    const promo = await PromoCode.findOne({
      code: code.toUpperCase().trim(),
    });

    if (!promo) {
      return NextResponse.json({
        success: false,
        message: "Invalid promo code.",
      });
    }

    if (!promo.active) {
      return NextResponse.json({
        success: false,
        message: "This promo code is inactive.",
      });
    }

    const now = new Date();

    if (promo.startDate && now < promo.startDate) {
      return NextResponse.json({
        success: false,
        message: "This promo code is not active yet.",
      });
    }

    if (promo.expiryDate && now > promo.expiryDate) {
      return NextResponse.json({
        success: false,
        message: "This promo code has expired.",
      });
    }

    if (promo.usedCount >= promo.usageLimit) {
      return NextResponse.json({
        success: false,
        message: "Promo code usage limit reached.",
      });
    }

    if (subtotal < promo.minimumOrderAmount) {
      return NextResponse.json({
        success: false,
        message: `Minimum order should be €${promo.minimumOrderAmount}.`,
      });
    }

    let discount = 0;

    if (promo.discountType === "percentage") {
      discount = (subtotal * promo.discountValue) / 100;

      if (
        promo.maximumDiscount &&
        discount > promo.maximumDiscount
      ) {
        discount = promo.maximumDiscount;
      }
    } else {
      discount = promo.discountValue;
    }

    if (discount > subtotal) {
      discount = subtotal;
    }

    return NextResponse.json({
      success: true,
      discount,
      finalTotal: subtotal - discount,
      promo: {
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
      },
    });
  } catch (err) {
    console.error(err);

    return NextResponse.json({
      success: false,
      message: "Something went wrong.",
    });
  }
}