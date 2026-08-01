"use client";

import Image from "next/image";
import "./NewArrivals.css";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function NewArrivals() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/products/new-arrivals?limit=8");
        const data = await res.json();

        if (data.success) {
          setProducts(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch new arrivals");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <section className="newArrivalsSection">
      <div className="newArrivalsWrapper">

        <h2 className="newArrivalsTitle">Explore New Arrivals</h2>

        <div className="productsGrid">

          {/* LOADING SKELETON */}
      {loading ? (
  Array.from({ length: 8 }).map((_, i) => (
    <div className="productCard skeletonCard" key={i}>
      <div className="productImageBox skeletonBox">
        <div className="skeletonImage" />
      </div>

      <div className="skeletonLine title" />
      <div className="skeletonLine price" />
    </div>
  ))
) : (
            products.map((item) => (
              
              <Link
                href={`/products/${item.slug}`}
                className="productCard"
                key={item._id}
              >

                {/* IMAGE BOX */}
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

                  {/* RATING */}
                  <div className="ratingBadge">
                    <span className="star">★</span>
                    <span>
                      {item.averageRating?.toFixed?.(1) || "4.5"}
                    </span>
                  </div>

                </div>

                {/* NAME */}
                <h3 className="productName">{item.name}</h3>

                {/* PRICE */}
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
          ((item.originalPrice - item.discountedPrice) /
            item.originalPrice) *
            100
        )}
        % OFF
      </span>
    </>
  )}
</div>

              </Link>

            ))
          )}

        </div>

       <div className="exploreMoreWrapper">
  <Link href="/products/new-arrivals" className="exploreMoreBtn">
    Explore More
  </Link>
</div>

      </div>
    </section>
  );
}