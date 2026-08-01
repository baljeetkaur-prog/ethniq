import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();

    // -------------------------
    // VALIDATION
    // -------------------------
    if (!body.name) {
      return NextResponse.json(
        { success: false, message: "Name required" },
        { status: 400 }
      );
    }

    if (!body.category) {
      return NextResponse.json(
        { success: false, message: "Category required" },
        { status: 400 }
      );
    }

    if (!body.primaryImage) {
      return NextResponse.json(
        { success: false, message: "Primary image required" },
        { status: 400 }
      );
    }

    if (!body.slug) {
      return NextResponse.json(
        { success: false, message: "Slug required" },
        { status: 400 }
      );
    }

    // -------------------------
    // FORMAT VARIANTS
    // -------------------------
    const formattedVariants = (body.variants || []).map((v: any) => ({
      color: v.color,
      colorCode: v.colorCode || "",
      images: v.images || [],
      sizes: (v.sizes || []).map((s: any) => ({
        size: s.size,
        stock: Number(s.stock || 0),
      })),
    }));

    // -------------------------
    // TOTAL STOCK
    // -------------------------
    const totalStock = formattedVariants.reduce((total: number, v: any) => {
      return (
        total +
        v.sizes.reduce((sum: number, s: any) => sum + s.stock, 0)
      );
    }, 0);

    // -------------------------
    // UNIQUE SLUG
    // -------------------------
    let slug = body.slug;
    let counter = 1;

    while (await Product.findOne({ slug })) {
      slug = `${body.slug}-${counter}`;
      counter++;
    }

    // -------------------------
    // CREATE PRODUCT
    // -------------------------
    const product = await Product.create({
      name: body.name,
      slug,

      description: body.description,
      specifications: body.specifications,

      originalPrice: Number(body.originalPrice),
      discountedPrice: body.discountedPrice
        ? Number(body.discountedPrice)
        : undefined,

      category: body.category,
      primaryImage: body.primaryImage,

      variants: formattedVariants,

      fabric: body.fabric,
      neckline: body.neckline,
      sleeveType: body.sleeveType,
      waistType: body.waistType,
      fitType: body.fitType,

      // keep for now
    occasion: body.occasion
  ?.toLowerCase()
  .trim()
  .replace(/\s+/g, "-"),

      totalStock,

      // ✅ NEW FLAGS
      isFeatured: Boolean(body.isFeatured),
      isOnSale: Boolean(body.isOnSale),
    });

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
export async function GET(req: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    

    // =========================
    // GET FILTERS FROM QUERY
    // =========================
    const categoryParam = searchParams.get("category");        // e.g. "id1,id2,id3"
    const sizeParam = searchParams.get("size");
    const colorParam = searchParams.get("color");
    const fabricParam = searchParams.get("fabric");
    const fitParam = searchParams.get("fit");
    const necklineParam = searchParams.get("neckline");
    const sleeveParam = searchParams.get("sleeve");
    const waistParam = searchParams.get("waist");
    const occasionParam = searchParams.get("occasion");
  

    const priceMin = Number(searchParams.get("priceMin") || 0);
    const priceMax = Number(searchParams.get("priceMax") || 100000);
    const sort = searchParams.get("sort");
    const featured =
  searchParams.get("featured") === "true";
  const sale =
  searchParams.get("sale") === "true";
let query: any = {
  isActive: true,
};

    // =========================
    // CATEGORY - MULTIPLE SUPPORT
    // =========================
    if (categoryParam) {
      const categoryIds = categoryParam.split(",").filter(Boolean);
      if (categoryIds.length === 1) {
        query.category = categoryIds[0];
      } else if (categoryIds.length > 1) {
        query.category = { $in: categoryIds };
      }
    }

    // =========================
    // BASIC ATTRIBUTES
    // =========================
    if (fabricParam) {
      const fabrics = fabricParam.split(",").filter(Boolean);
      if (fabrics.length) query.fabric = { $in: fabrics };
    }
    if (fitParam) {
      const fits = fitParam.split(",").filter(Boolean);
      if (fits.length) query.fitType = { $in: fits };
    }
    if (necklineParam) {
      const necklines = necklineParam.split(",").filter(Boolean);
      if (necklines.length) query.neckline = { $in: necklines };
    }
    if (sleeveParam) {
      const sleeves = sleeveParam.split(",").filter(Boolean);
      if (sleeves.length) query.sleeveType = { $in: sleeves };
    }
    if (waistParam) {
      const waists = waistParam.split(",").filter(Boolean);
      if (waists.length) query.waistType = { $in: waists };
    }
    if (occasionParam) {
  query.occasion = {
    $regex: occasionParam,
    $options: "i",
  };
}
    if (featured) {
  query.isFeatured = true;
}
if (sale) {
  query.isOnSale = true;
}

    // =========================
    // PRICE FILTER
    // =========================
    query.$expr = {
      $and: [
        {
          $gte: [
            { $ifNull: ["$discountedPrice", "$originalPrice"] },
            priceMin,
          ],
        },
        {
          $lte: [
            { $ifNull: ["$discountedPrice", "$originalPrice"] },
            priceMax,
          ],
        },
      ],
    };

    // =========================
    // VARIANT FILTER (COLOR + SIZE)
    // =========================
    const sizes = sizeParam?.split(",").filter(Boolean) || [];
    const colors = colorParam?.split(",").filter(Boolean) || [];

    if (colors.length || sizes.length) {
      query.variants = {
        $elemMatch: {
          ...(colors.length && {
            color: { $in: colors.map((c) => new RegExp(`^${c}$`, "i")) },
          }),
          ...(sizes.length && {
            sizes: {
              $elemMatch: {
                size: { $in: sizes.map((s) => new RegExp(`^${s}$`, "i")) },
              },
            },
          }),
        },
      };
    }

// =========================
// SORTING
// =========================
let sortOption: any = {};

if (sort === "featured") {
  sortOption = {
    isFeatured: -1,
    createdAt: -1,
  };
}

if (sort === "low_high") {
  sortOption = {
    discountedPrice: 1,
    originalPrice: 1,
  };
}

if (sort === "high_low") {
  sortOption = {
    discountedPrice: -1,
    originalPrice: -1,
  };
}

if (sort === "az") {
  sortOption = { name: 1 };
}

if (sort === "za") {
  sortOption = { name: -1 };
}

if (sort === "old_new") {
  sortOption = { createdAt: 1 };
}

if (sort === "new_old") {
  sortOption = { createdAt: -1 };
}

    // =========================
    // FETCH PRODUCTS
    // =========================
    const products = await Product.find(query)
      .populate("category")
      .sort(sortOption)
      .lean();   // Better performance

    return NextResponse.json({
      success: true,
      data: products,
    });

  } catch (error) {
    console.error("Products API Error:", error);
    return NextResponse.json(
      { success: false, message: "Error fetching products" },
      { status: 500 }
    );
  }
}