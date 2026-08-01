import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import type { Metadata } from "next";

import Products from "@/app/products/Products";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ occasion: string }>;
}): Promise<Metadata> {

  const { occasion } = await params;

  const decodedOccasion = decodeURIComponent(occasion)
    .replace(/-/g, " ")
    .trim();

  const occasionTitle =
    decodedOccasion.charAt(0).toUpperCase() +
    decodedOccasion.slice(1);


  return {
    title: `${occasionTitle} Wear Collection | Shop Latest Styles`,
    description: `Explore our latest ${decodedOccasion} wear collection. Shop stylish outfits designed for every special occasion with premium quality and modern designs.`,
    
    keywords: [
      `${decodedOccasion} wear`,
      `${decodedOccasion} outfits`,
      `${decodedOccasion} dresses`,
      `women ${decodedOccasion} collection`,
    ],

    openGraph: {
      title: `${occasionTitle} Wear Collection | Shop Latest Styles`,
      description: `Discover elegant ${decodedOccasion} outfits for every occasion.`,
      type: "website",
    },

    twitter: {
      card: "summary_large_image",
      title: `${occasionTitle} Wear Collection`,
      description: `Shop trendy ${decodedOccasion} outfits online.`,
    },
  };
}

export default async function OccasionPage({
  params,
}: {
  params: Promise<{ occasion: string }>;
}) {
  await dbConnect();


const { occasion } = await params;
const decodedOccasion = decodeURIComponent(occasion).trim().toLowerCase();

const products = await Product.find({
  isActive: true,
  occasion: {
    $regex: decodedOccasion,
    $options: "i"        // Case-insensitive
  }
})
  .populate("category")
  .sort({ createdAt: -1 })
  .lean();

  // FETCH CATEGORIES
  const categories = await Category.find();

  // FILTERS
  const filters = {
    priceRange: {
      min: 0,
      max:
        Math.max(
          ...products.map(
            (p: any) =>
              p.discountedPrice ||
              p.originalPrice
          )
        ) || 10000,
    },

    sizes: [
      ...new Set(
        products.flatMap((p: any) =>
          p.variants.flatMap((v: any) =>
            v.sizes.map((s: any) => s.size)
          )
        )
      ),
    ],

    colors: [
      ...new Map(
        products
          .flatMap((p: any) => p.variants)
          .map((v: any) => [
            v.color,
            {
              color: v.color,
              colorCode: v.colorCode,
            },
          ])
      ).values(),
    ],

    fabric: [
      ...new Set(
        products
          .map((p: any) => p.fabric)
          .filter(Boolean)
      ),
    ],

    fitType: [
      ...new Set(
        products
          .map((p: any) => p.fitType)
          .filter(Boolean)
      ),
    ],

    neckline: [
      ...new Set(
        products
          .map((p: any) => p.neckline)
          .filter(Boolean)
      ),
    ],

    sleeveType: [
      ...new Set(
        products
          .map((p: any) => p.sleeveType)
          .filter(Boolean)
      ),
    ],

    waistType: [
      ...new Set(
        products
          .map((p: any) => p.waistType)
          .filter(Boolean)
      ),
    ],
  };

  return (
<Products
  initialCategories={JSON.parse(JSON.stringify(categories))}
  initialProducts={JSON.parse(JSON.stringify(products))}
  initialFilters={JSON.parse(JSON.stringify(filters))}
  occasion={decodedOccasion}
/>
  );
}