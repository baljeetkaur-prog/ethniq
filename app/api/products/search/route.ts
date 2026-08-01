import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category");
    const size = searchParams.get("size");
    const color = searchParams.get("color");
    const fabric = searchParams.get("fabric");
    const fit = searchParams.get("fit");
    const neckline = searchParams.get("neckline");
    const sleeve = searchParams.get("sleeve");
    const waist = searchParams.get("waist");
    const priceMin = searchParams.get("priceMin");
    const priceMax = searchParams.get("priceMax");
    const sort = searchParams.get("sort") || "newest";

    if (!q) {
      return NextResponse.json({
        success: false,
        message: "Search query is required",
      }, { status: 400 });
    }

    const searchRegex = new RegExp(q, "i");

    const query: any = {
      isActive: true,
      $or: [
        { name: searchRegex },
        { description: searchRegex },
        { slug: searchRegex },
        { occasion: searchRegex },
        { "variants.sku": searchRegex },
      ],
    };

    // === Apply Filters ===
    if (category) {
      query.category = { $in: category.split(",") };
    }
    if (size) {
      query.sizes = { $in: size.split(",") };
    }
    if (color) {
      query["variants.color"] = { $in: color.split(",") };
    }
    if (fabric) {
      query.fabric = { $in: fabric.split(",") };
    }
    if (fit) {
      query.fitType = { $in: fit.split(",") };
    }
    if (neckline) {
      query.neckline = { $in: neckline.split(",") };
    }
    if (sleeve) {
      query.sleeveType = { $in: sleeve.split(",") };
    }
    if (waist) {
      query.waistType = { $in: waist.split(",") };
    }

    // Price Range
    if (priceMin || priceMax) {
      query.$and = query.$and || [];
      if (priceMin) {
        query.$and.push({
          $or: [
            { discountedPrice: { $gte: Number(priceMin) } },
            { originalPrice: { $gte: Number(priceMin) } }
          ]
        });
      }
      if (priceMax) {
        query.$and.push({
          $or: [
            { discountedPrice: { $lte: Number(priceMax) } },
            { originalPrice: { $lte: Number(priceMax) } }
          ]
        });
      }
    }

    // Sorting
    let sortOption: any = { createdAt: -1 };
    if (sort === "low_high") sortOption = { discountedPrice: 1, originalPrice: 1 };
    if (sort === "high_low") sortOption = { discountedPrice: -1, originalPrice: -1 };
    if (sort === "az") sortOption = { name: 1 };
    if (sort === "za") sortOption = { name: -1 };
    

    const products = await Product.find(query)
      .populate("category")
      .sort(sortOption)
      .limit(50)
      .lean();

    return NextResponse.json({
      success: true,
      data: products,
      count: products.length,
    });

  } catch (error: any) {
    console.error("Search API Error:", error);
    return NextResponse.json({
      success: false,
      message: "Failed to search products",
    }, { status: 500 });
  }
}