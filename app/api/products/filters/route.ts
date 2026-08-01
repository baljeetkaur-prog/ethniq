import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";

export async function GET(req: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("category"); // ✅ get category

    // ✅ APPLY CATEGORY FILTER (if exists)
    const query: any = {};
    if (categoryId) {
      query.category = categoryId;
    }

    const products = await Product.find(query);

    const colorsMap = new Map();
    const sizesSet = new Set();
    const fabricSet = new Set();
    const fitSet = new Set();
    const necklineSet = new Set();
    const sleeveSet = new Set();
    const waistSet = new Set();

    let minPrice = Infinity;
    let maxPrice = 0;

    products.forEach((p: any) => {

      // ✅ PRICE
      const price = p.discountedPrice || p.originalPrice;
      if (price < minPrice) minPrice = price;
      if (price > maxPrice) maxPrice = price;

      // ✅ ATTRIBUTES
      if (p.fabric) fabricSet.add(p.fabric);
      if (p.fitType) fitSet.add(p.fitType);
      if (p.neckline) necklineSet.add(p.neckline);
      if (p.sleeveType) sleeveSet.add(p.sleeveType);
      if (p.waistType) waistSet.add(p.waistType);

      // ✅ VARIANTS
      p.variants?.forEach((v: any) => {
        if (v.color) {
          colorsMap.set(v.color.trim(), {
            color: v.color.trim(),
            colorCode: v.colorCode || "#000000",
          });
        }

        v.sizes?.forEach((s: any) => {
          if (s.size) sizesSet.add(s.size);
        });
      });

    });

    return NextResponse.json({
      colors: Array.from(colorsMap.values()),
      sizes: Array.from(sizesSet),
      fabric: Array.from(fabricSet),
      fitType: Array.from(fitSet),
      neckline: Array.from(necklineSet),
      sleeveType: Array.from(sleeveSet),
      waistType: Array.from(waistSet),
      priceRange: {
        min: minPrice === Infinity ? 0 : minPrice,
        max: maxPrice,
      },
    });

  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching filters" },
      { status: 500 }
    );
  }
}