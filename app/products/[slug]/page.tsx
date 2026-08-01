import ProductDetail from "./ProductDetailPage";

import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import mongoose from "mongoose";
import type { Metadata } from "next";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  await dbConnect();

  let product;

  if (mongoose.Types.ObjectId.isValid(slug)) {
    product = await Product.findById(slug).populate("category");
  } else {
    product = await Product.findOne({ slug }).populate("category");
  }

  if (!product) {
    return {
      title: "Product Not Found | Ethniq UK",
      description: "The requested product could not be found.",
    };
  }

  const title =
    product.seoTitle ||
    `${product.name} | Ethniq UK`;

  const description =
    product.seoDescription ||
    product.shortDescription ||
    product.description?.replace(/<[^>]*>/g, "").slice(0, 160) ||
    `Shop ${product.name} online at Ethniq UK.`;

  return {
    title,
    description,

    keywords: product.seoKeywords || [
      product.name,
      product.category?.name,
      "Ethniq UK",
    ],

    openGraph: {
      title,
      description,
      url: `https://your-domain.com/products/${product.slug}`,
      type: "website",
      images: [
        {
          url: product.primaryImage?.url,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [product.primaryImage?.url],
    },

    alternates: {
      canonical: `https://your-domain.com/products/${product.slug}`,
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;

  await dbConnect();

  let product;

  if (mongoose.Types.ObjectId.isValid(slug)) {
    product = await Product.findById(slug)
      .populate("category");
  } else {
    product = await Product.findOne({
      slug,
    }).populate("category");
  }

  if (!product) {
    return <p>Product not found</p>;
  }

  return (
    <ProductDetail
      initialProduct={JSON.parse(
        JSON.stringify(product)
      )}
    />
  );
}