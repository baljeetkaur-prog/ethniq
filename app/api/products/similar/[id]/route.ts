import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    let currentProduct;

    // =========================
    // FIND CURRENT PRODUCT
    // =========================
    if (mongoose.Types.ObjectId.isValid(id)) {
      currentProduct = await Product.findById(id);
    } else {
      currentProduct = await Product.findOne({ slug: id });
    }

    if (!currentProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    // =========================
    // FIND SIMILAR PRODUCTS
    // SAME CATEGORY
    // EXCLUDE CURRENT PRODUCT
    // =========================
    const similarProducts = await Product.find({
      category: currentProduct.category,
      _id: { $ne: currentProduct._id },
      isActive: true,
    })
      .populate("category")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    return NextResponse.json({
      success: true,
      data: similarProducts,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}