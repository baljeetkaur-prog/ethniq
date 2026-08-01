import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import PromoCode from "@/models/PromoCode";

export async function GET() {
  try {
    await dbConnect();

    const promos = await PromoCode.find().sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      promos,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json({
      success: false,
      message: "Failed to fetch promo codes.",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const body = await req.json();

    const promo = await PromoCode.create({
      code: body.code.toUpperCase().trim(),
      discountType: body.discountType,
      discountValue: body.discountValue,
      minimumOrderAmount: body.minimumOrderAmount || 0,
      maximumDiscount: body.maximumDiscount || null,
      usageLimit: body.usageLimit || 999999,
      startDate: body.startDate || null,
      expiryDate: body.expiryDate || null,
      active: true,
    });

    return NextResponse.json({
      success: true,
      promo,
      message: "Promo code created successfully.",
    });
  } catch (error: any) {
    console.error(error);

    if (error.code === 11000) {
      return NextResponse.json({
        success: false,
        message: "Promo code already exists.",
      });
    }

    return NextResponse.json({
      success: false,
      message: "Failed to create promo code.",
    });
  }
}