import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";

export async function GET() {
  try {
    await dbConnect();

    const occasions = await Product.distinct(
      "occasion",
      {
        occasion: {
          $exists: true,
          $ne: "",
        },
        isActive: true,
      }
    );

    return NextResponse.json({
      success: true,
      data: occasions,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch occasions",
      },
      { status: 500 }
    );
  }
}