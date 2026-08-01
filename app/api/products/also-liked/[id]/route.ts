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
    // FETCH PRODUCTS
    // =========================
const products = await Product.aggregate([
  {
    $match: {
      _id: { $ne: currentProduct._id },
      isActive: true,
    },
  },

  // prioritize featured products
  {
    $addFields: {
      priorityScore: {
        $add: [
          { $cond: ["$isFeatured", 50, 0] },
          { $ifNull: ["$averageRating", 0] },
          {
            $divide: [
              { $ifNull: ["$reviewCount", 0] },
              10,
            ],
          },
        ],
      },
    },
  },

  // randomize
  {
    $sample: {
      size: 20,
    },
  },

  // sort after randomization
  {
    $sort: {
      priorityScore: -1,
    },
  },

  // final limit
  {
    $limit: 8,
  },
]);

    return NextResponse.json({
      success: true,
      data: products,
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