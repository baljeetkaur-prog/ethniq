import Products from "@/app/products/Products";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  await dbConnect();

  const category = await Category.findOne({ slug });

  if (!category) {
    return <p>Category not found</p>;
  }

  // ALL CATEGORIES (for filter dropdown)
  const categories = await Category.find({}).sort({ name: 1 });

  // Get ALL products (no category filter) for filter calculation
  const allProducts = await Product.find({}).lean();

  // Initial products - still show this category first
  const initialProducts = await Product.find({
    category: category._id,
  })
    .limit(20)
    .sort({ createdAt: -1 })
    .populate("category")
    .lean();

  // Calculate filters from ALL products (important for multiple category selection)
  const filters = {
    sizes: [...new Set(allProducts.flatMap((p: any) => p.sizes || []))],

    colors: [
      ...new Map(
        allProducts
          .flatMap((p: any) => p.variants || [])
          .map((v: any) => [
            v.color,
            { color: v.color, colorCode: v.colorCode },
          ])
      ).values(),
    ],

    fabric: [...new Set(allProducts.map((p: any) => p.fabric).filter(Boolean))],
    fitType: [...new Set(allProducts.map((p: any) => p.fitType).filter(Boolean))],
    neckline: [...new Set(allProducts.map((p: any) => p.neckline).filter(Boolean))],
    sleeveType: [...new Set(allProducts.map((p: any) => p.sleeveType).filter(Boolean))],
    waistType: [...new Set(allProducts.map((p: any) => p.waistType).filter(Boolean))],

    priceRange: {
      min: Math.min(...allProducts.map((p: any) => p.discountedPrice || p.originalPrice || 0)) || 0,
      max: Math.max(...allProducts.map((p: any) => p.discountedPrice || p.originalPrice || 10000)) || 10000,
    },
  };

  return (
    <Products
      categoryId={String(category._id)}           // This will pre-select the current category
      initialCategories={JSON.parse(JSON.stringify(categories))}
      initialProducts={JSON.parse(JSON.stringify(initialProducts))}
      initialFilters={JSON.parse(JSON.stringify(filters))}
    />
  );
}