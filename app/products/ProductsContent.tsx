"use client";

import { useEffect, useState } from "react";
import LeftFilters from "./LeftFilters";
import RightProducts from "./RightProducts";
import { useSearchParams } from "next/navigation";
import "./products.css";

type ProductsProps = {
  categoryId?: string;
  initialCategories: any;
  initialProducts: any;
  initialFilters: any;
  isNewArrivals?: boolean;
  isFeaturedPage?: boolean;
  isSalePage?: boolean;
  occasion?: string;
};

export default function Products({
  categoryId,
  initialCategories,
  initialProducts,
  initialFilters,
  isNewArrivals,
  isFeaturedPage,
  isSalePage,
  occasion,
}: ProductsProps) { 

  const searchParams = useSearchParams();
  const urlSearchQuery = searchParams.get("search") || "";

  const [sort, setSort] = useState(
    isNewArrivals ? "new_old" : 
    isFeaturedPage ? "featured" : "default"
  );

  type SelectedFiltersType = {
    category: string[];
    size: string[];
    color: string[];
    fabric: string[];
    fit: string[];
    neckline: string[];
    sleeve: string[];
    waist: string[];
    priceMin: number;
    priceMax: number;
  };

  const [selectedFilters, setSelectedFilters] = useState<SelectedFiltersType>({
    category: categoryId ? [categoryId] : [],
    size: [],
    color: [],
    fabric: [],
    fit: [],
    neckline: [],
    sleeve: [],
    waist: [],
    priceMin: initialFilters?.priceRange?.min || 0,
    priceMax: initialFilters?.priceRange?.max || 100000,
  });

  useEffect(() => {
    if (categoryId) {
      setSelectedFilters(prev => ({
        ...prev,
        category: [categoryId],
      }));
    }
  }, [categoryId]);

  return (
    <div className="mainprodpg">
      <div className="mainprodpgContainer">

        {/* LEFT FILTERS */}
        <aside className="mainprodpgFilters">
          <LeftFilters
            selectedFilters={selectedFilters}
            setSelectedFilters={setSelectedFilters}
            categoryId={categoryId}
            initialCategories={initialCategories}
            initialFilters={initialFilters}
          />
        </aside>

        {/* RIGHT SIDE */}
        <main className="mainprodpgProducts">

          <div className="mainprodpgTopBar">

            <div className="mainprodpgBreadcrumb">
              <span>Home</span> /{" "}
              <span className="activeCrumb">
                {isFeaturedPage ? "Featured" : isNewArrivals ? "New Arrivals" : "All Products"}
              </span>
            </div>

            <div className="mainprodpgSortBox">
              <span className="sortLabel">Sort by:</span>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="default">All Products</option>
                <option value="featured">Featured</option>
                <option value="az">Alphabetically (A-Z)</option>
                <option value="za">Alphabetically (Z-A)</option>
                <option value="high_low">Price: High to Low</option>
                <option value="low_high">Price: Low to High</option>
                <option value="old_new">Date: Old to New</option>
                <option value="new_old">Date: New to Old</option>
              </select>
            </div>

          </div>

          <div className="mainprodpgDivider" />

          <RightProducts
            sort={sort}
            filters={selectedFilters}
            initialProducts={initialProducts}
            isNewArrivals={isNewArrivals}
            isFeaturedPage={isFeaturedPage}
            isSalePage={isSalePage}
            occasion={occasion}
            searchQuery={urlSearchQuery}
          />

        </main>
      </div>
    </div>
  );
}