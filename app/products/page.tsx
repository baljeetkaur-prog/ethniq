import type { Metadata } from "next";
import Products from "./Products"; 
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";


export const metadata: Metadata = {
  title: "Women's Indian & Western Wear Collection | Ethniq UK",

  description:
    "Explore Ethniq UK's premium collection of women's Indian and western wear. Shop elegant sarees, lehengas, dresses, co-ord sets and fashion outfits designed for every occasion.",

  keywords: [
    "Ethniq UK",
    "women's clothing UK",
    "Indian wear UK",
    "western wear UK",
    "women fashion UK",
    "sarees UK",
    "designer lehengas UK",
    "Indian dresses UK",
    "party wear dresses UK",
    "women's ethnic wear UK",
    "bridal wear UK",
    "occasion wear UK",
    "online women's clothing store UK",
    "premium fashion UK",
  ],

  openGraph: {
    title: "Ethniq UK | Premium Indian & Western Women's Wear",
    description:
      "Discover elegant Indian and western fashion collections at Ethniq UK. Shop sarees, lehengas, dresses and premium women's clothing online.",
    type: "website",
    url: "https://your-domain.com/products",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ethniq UK Women's Fashion Collection",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Ethniq UK | Women's Fashion Collection",
    description:
      "Shop premium Indian and western women's wear including sarees, lehengas, dresses and occasion outfits.",
    images: ["/og-image.jpg"],
  },

  alternates: {
    canonical: "https://your-domain.com/products",
  },
};


export default async function Page() {
  await dbConnect();

  // categories
  const categories = await Category.find({}).sort({ name: 1 });

  // initial products
  const products = await Product.find({})
    .limit(20)
    .sort({ createdAt: -1 })
    .populate("category");

  // FILTER DATA
  const allProducts = await Product.find({});

  const filters = {
    sizes: [...new Set(allProducts.flatMap((p) => p.sizes || []))],

    colors: [
      ...new Map(
        allProducts
          .flatMap((p) => p.variants || [])
          .map((v) => [
            v.color,
            {
              color: v.color,
              colorCode: v.colorCode,
            },
          ])
      ).values(),
    ],

    fabric: [...new Set(allProducts.map((p) => p.fabric).filter(Boolean))],

    fitType: [...new Set(allProducts.map((p) => p.fitType).filter(Boolean))],

    neckline: [
      ...new Set(allProducts.map((p) => p.neckline).filter(Boolean)),
    ],

    sleeveType: [
      ...new Set(allProducts.map((p) => p.sleeveType).filter(Boolean)),
    ],

    waistType: [
      ...new Set(allProducts.map((p) => p.waistType).filter(Boolean)),
    ],

    priceRange: {
      min: Math.min(
        ...allProducts.map(
          (p) => p.discountedPrice || p.originalPrice
        )
      ),
      max: Math.max(
        ...allProducts.map(
          (p) => p.discountedPrice || p.originalPrice
        )
      ),
    },
  };

  return (
    <Products
      initialCategories={JSON.parse(JSON.stringify(categories))}
      initialProducts={JSON.parse(JSON.stringify(products))}
      initialFilters={JSON.parse(JSON.stringify(filters))}
    />
  );
}