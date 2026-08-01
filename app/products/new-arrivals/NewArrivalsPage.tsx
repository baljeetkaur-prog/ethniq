import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";

import Products from "../Products";

export default async function NewArrivalsPage() {
  await dbConnect();

  // latest products
  const products = await Product.find({
    isActive: true,
  })
    .populate("category")
    .sort({ createdAt: -1 });

  // categories
  const categories = await Category.find();

  // filters
  const filters = {
    priceRange: {
      min: 0,
      max:
        Math.max(
          ...products.map(
            (p: any) =>
              p.discountedPrice || p.originalPrice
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

    fabric: [...new Set(products.map((p: any) => p.fabric).filter(Boolean))],

    fitType: [...new Set(products.map((p: any) => p.fitType).filter(Boolean))],

    neckline: [...new Set(products.map((p: any) => p.neckline).filter(Boolean))],

    sleeveType: [...new Set(products.map((p: any) => p.sleeveType).filter(Boolean))],

    waistType: [...new Set(products.map((p: any) => p.waistType).filter(Boolean))],
  };

  return (
    <Products
      initialCategories={JSON.parse(JSON.stringify(categories))}
      initialProducts={JSON.parse(JSON.stringify(products))}
      initialFilters={JSON.parse(JSON.stringify(filters))}
      isNewArrivals={true}
    />
  );
}