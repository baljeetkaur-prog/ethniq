"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import "./RightProducts.css";
import Link from "next/link";

type Props = {
  sort: string;
  filters: any;
  initialProducts: any;
  isNewArrivals?: boolean;
  isFeaturedPage?: boolean;
  isSalePage?: boolean;
  occasion?: string;
  searchQuery?: string;
};

export default function RightProducts({
  sort,
  filters,
  initialProducts,
  isNewArrivals,
  isFeaturedPage,
  isSalePage,
  occasion,
  searchQuery = "",
}: Props) {
  const [products, setProducts] = useState<any[]>(
    searchQuery?.trim() ? [] : (initialProducts || [])
  );
  const [loading, setLoading] = useState(false);

useEffect(() => {
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (searchQuery?.trim()) {
        // === SEARCH MODE + FILTERS ===
        params.append("q", searchQuery.trim());

        // Apply all active filters
        if (filters.category?.length) {
          params.append("category", filters.category.join(","));
        }
        if (filters.size?.length) {
          params.append("size", filters.size.join(","));
        }
        if (filters.color?.length) {
          params.append("color", filters.color.join(","));
        }
        if (filters.fabric?.length) {
          params.append("fabric", filters.fabric.join(","));
        }
        if (filters.fit?.length) {
          params.append("fit", filters.fit.join(","));
        }
        if (filters.neckline?.length) {
          params.append("neckline", filters.neckline.join(","));
        }
        if (filters.sleeve?.length) {
          params.append("sleeve", filters.sleeve.join(","));
        }
        if (filters.waist?.length) {
          params.append("waist", filters.waist.join(","));
        }

        params.append("priceMin", String(filters.priceMin ?? 0));
        params.append("priceMax", String(filters.priceMax ?? 100000));

        if (sort) params.append("sort", sort);

        const searchUrl = `/api/products/search?${params.toString()}`;
        const res = await fetch(searchUrl);

        const data = await res.json();

        if (data.success) {
          setProducts(data.data);
        } else {
          setProducts([]);
        }
      } 
      else {
        // === NORMAL FILTER MODE (unchanged) ===
        const normalParams = new URLSearchParams();

        if (filters.category?.length) {
          normalParams.append("category", filters.category.join(","));
        }
        if (filters.size?.length) {
          normalParams.append("size", filters.size.join(","));
        }
        if (filters.color?.length) {
          normalParams.append("color", filters.color.join(","));
        }
        if (filters.fabric?.length) {
          normalParams.append("fabric", filters.fabric.join(","));
        }
        if (filters.fit?.length) {
          normalParams.append("fit", filters.fit.join(","));
        }
        if (filters.neckline?.length) {
          normalParams.append("neckline", filters.neckline.join(","));
        }
        if (filters.sleeve?.length) {
          normalParams.append("sleeve", filters.sleeve.join(","));
        }
        if (filters.waist?.length) {
          normalParams.append("waist", filters.waist.join(","));
        }

        normalParams.append("priceMin", String(filters.priceMin ?? 0));
        normalParams.append("priceMax", String(filters.priceMax ?? 100000));

        if (sort === "featured" || isFeaturedPage) {
          normalParams.append("featured", "true");
        } else {
          normalParams.append("sort", sort || "default");
        }

        if (occasion) normalParams.append("occasion", occasion);
        if (isSalePage) normalParams.append("sale", "true");
        if (isNewArrivals) normalParams.append("newArrivals", "true");

        const res = await fetch(`/api/products?${normalParams.toString()}`);

        const data = await res.json();

        if (data.success) {
          setProducts(data.data);
        } else {
          setProducts([]);
        }
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  fetchProducts();
}, [filters, sort, occasion, isFeaturedPage, isSalePage, isNewArrivals, searchQuery]);

  // EMPTY STATE
  if (!loading && !products.length) {
    return <p className="emptyText">No products found</p>;
  }

  return (
    <div className="mainprodpgGrid">
      {/* SKELETONS */}
      {loading
        ? Array.from({ length: 8 }).map((_, i) => (
            <div className="productCard skeletonCard" key={i}>
              <div className="productImageBox skeletonBox">
                <div className="skeletonImage" />
              </div>
              <div className="skeletonLine title" />
              <div className="skeletonLine price" />
            </div>
          ))
        : products.map((item) => {
            const hoverImg =
              item.variants?.[0]?.images?.[1]?.url ||
              item.variants?.[0]?.images?.[0]?.url ||
              item.primaryImage?.url;

            const discountPercent =
              item.discountedPrice && item.originalPrice
                ? Math.round(
                    ((item.originalPrice - item.discountedPrice) /
                      item.originalPrice) *
                      100
                  )
                : 0;

            return (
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
                    src={hoverImg}
                    alt={item.name}
                    fill
                    className="productImage hoverImg"
                  />

                  {/* RATING BADGE */}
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
                        {discountPercent}% OFF
                      </span>
                    </>
                  )}
                </div>
              </Link>
            );
          })}
    </div>
  );
}