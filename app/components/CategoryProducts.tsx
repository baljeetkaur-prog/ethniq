"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import "./CategoryProducts.css";
import Link from "next/link";

export default function CategoryProducts() {
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryProducts, setCategoryProducts] = useState<any>({});
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchCategories = async () => {
    setLoading(true);

    const res = await fetch("/api/categories");
    const data = await res.json();

    if (data.success) {
      setCategories(data.data);
    }

    setLoading(false);
  };

  fetchCategories();
}, []);
const SkeletonGrid = () => {
  return (
    <div className="productsGrid">
      {Array.from({ length: 4 }).map((_, i) => (
        <div className="productSkeletonCard" key={i}>
          <div className="productSkeletonImg" />
          <div className="productSkeletonText" />
          <div className="productSkeletonPrice" />
        </div>
      ))}
    </div>
  );
};

  useEffect(() => {
    const fetchAllProducts = async () => {
      if (!categories.length) return;

      const results: any = {};

      await Promise.all(
        categories.map(async (cat) => {
          const res = await fetch(
            `/api/products?category=${cat._id}&limit=4`
          );
          const data = await res.json();

          if (data.success) {
            results[cat._id] = data.data;
          }
        })
      );

      setCategoryProducts(results);
    };

    fetchAllProducts();
  }, [categories]);

  return (
    <section className="categorySection">

     {(loading
  ? categories
  : categories.filter(
      (cat) => (categoryProducts[cat._id] || []).length > 0
    )
).map((cat, idx) => {
  const products = categoryProducts[cat._id] || [];
  const isGrey = idx % 2 === 1;

  return (
    <div
      key={cat._id}
      className={`categoryBlock ${isGrey ? "greyBg" : ""}`}
    >
      <h2 className="categoryTitle">{cat.name}</h2>

      {loading ? (
        <SkeletonGrid />
      ) : (
        <div className="productsGrid">
          {products.map((item: any) => (
            <Link
              href={`/products/${item.slug}`}
              className="productCard"
              key={item._id}
            >
              <div className="productImageBox">
                <Image
                  src={item.primaryImage?.url}
                  alt={item.name}
                  fill
                  className="productImage defaultImg"
                />

                <Image
                  src={
                    item.variants?.[0]?.images?.[1]?.url ||
                    item.variants?.[0]?.images?.[0]?.url ||
                    item.primaryImage?.url
                  }
                  alt={item.name}
                  fill
                  className="productImage hoverImg"
                />

                <div className="ratingBadge">
                  <span className="star">★</span>
                  <span>
                    {item.averageRating?.toFixed?.(1) || "4.5"}
                  </span>
                </div>
              </div>

              <h3 className="productName">{item.name}</h3>

              <div className="priceBox">
                <span className="discountPrice">
                  €{item.discountedPrice || item.originalPrice}
                </span>

                {item.discountedPrice && item.originalPrice && (
                  <>
                    <span className="originalPrice">
                      €{item.originalPrice}
                    </span>

                    <span className="discountPercent">
                      {Math.round(
                        ((item.originalPrice -
                          item.discountedPrice) /
                          item.originalPrice) *
                          100
                      )}
                      % OFF
                    </span>
                  </>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="categoryBtnWrapper">
        <Link
          href={`/category/${cat.slug}`}
          className="categoryExploreBtn"
        >
          Explore More {cat.name}
        </Link>
      </div>
    </div>
  );
})}

    </section>
  );
}