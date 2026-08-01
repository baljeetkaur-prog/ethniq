"use client";

import { useEffect, useMemo, useState } from "react";
import "./LeftFilters.css";


export default function LeftFilters({
  selectedFilters,
  setSelectedFilters,
  categoryId,
  initialCategories,
  initialFilters,
}: any) {
  const [filters] = useState(initialFilters);
  const [categories] = useState(initialCategories);
  const [dynamicFilters, setDynamicFilters] = useState(initialFilters);

  // Get currently active categories
  const activeCategoryIds = useMemo(() => {
    return selectedFilters.category?.length 
      ? selectedFilters.category 
      : categoryId ? [categoryId] : [];
  }, [selectedFilters.category, categoryId]);

  // Fetch category-specific filters
  useEffect(() => {
    const fetchCategoryFilters = async () => {
      if (activeCategoryIds.length === 0) {
        setDynamicFilters(initialFilters);
        return;
      }

      try {
        const res = await fetch(`/api/products/filters?category=${activeCategoryIds.join(",")}`);
        
        if (res.ok) {
          const data = await res.json();
          setDynamicFilters({
            colors: data.colors || [],
            sizes: data.sizes || [],
            fabric: data.fabric || [],
            fitType: data.fitType || [],
            neckline: data.neckline || [],
            sleeveType: data.sleeveType || [],
            waistType: data.waistType || [],
            priceRange: data.priceRange || filters?.priceRange,
          });
        } else {
          setDynamicFilters(initialFilters);
        }
      } catch (error) {
        console.error("Failed to fetch category filters:", error);
        setDynamicFilters(initialFilters);
      }
    };

    fetchCategoryFilters();
  }, [activeCategoryIds, initialFilters, filters]);

  const availableFilters = dynamicFilters;

  // ✅ COMMON HANDLER
  const handleCheckbox = (type: string, value: string) => {
    setSelectedFilters((prev: any) => {
      const exists = prev[type]?.includes(value);
      return {
        ...prev,
        [type]: exists
          ? prev[type].filter((v: string) => v !== value)
          : [...(prev[type] || []), value],
      };
    });
  };

  // ✅ CLEAR ALL
  const clearAll = () => {
    setSelectedFilters({
      category: categoryId ? [categoryId] : selectedFilters.category || [],
      size: [],
      color: [],
      fabric: [],
      fit: [],
      neckline: [],
      sleeve: [],
      waist: [],
      priceMin: filters?.priceRange?.min || 0,
      priceMax: filters?.priceRange?.max || 10000,
    });
  };

  return (
    <div className="leftFilters">
      {/* HEADER */}
      <div className="filterHeader">
        <h3>FILTERS</h3>
        <button className="clearBtn" onClick={clearAll}>
          CLEAR ALL
        </button>
      </div>

      {/* CATEGORY */}
      <div className="filterBlock">
        <h4>Category</h4>
        {categories.map((cat: any) => (
          <label key={cat._id}>
            <input
              type="checkbox"
              checked={selectedFilters.category?.includes(cat._id)}
              onChange={() => handleCheckbox("category", cat._id)}
            />
            {cat.name}
          </label>
        ))}
      </div>

      {/* PRICE */}
      <div className="filterBlock">
        <h4>Price</h4>
        <div className="priceSliderWrap">
          <div className="priceTrack" />

          <input
            type="range"
            min={filters.priceRange?.min || 0}
            max={filters.priceRange?.max || 10000}
            value={selectedFilters.priceMin}
            className="range rangeMin"
            onChange={(e) =>
              setSelectedFilters((prev: any) => ({
                ...prev,
                priceMin: Math.min(Number(e.target.value), prev.priceMax - 1),
              }))
            }
          />

          <input
            type="range"
            min={filters.priceRange?.min || 0}
            max={filters.priceRange?.max || 10000}
            value={selectedFilters.priceMax}
            className="range rangeMax"
            onChange={(e) =>
              setSelectedFilters((prev: any) => ({
                ...prev,
                priceMax: Math.max(Number(e.target.value), prev.priceMin + 1),
              }))
            }
          />
        </div>

        <div className="priceRangeText">
          €{selectedFilters.priceMin} - €{selectedFilters.priceMax}
        </div>
      </div>

      {/* SIZE */}
      {availableFilters.sizes?.length > 0 && (
        <div className="filterBlock">
          <h4>Size</h4>
          {availableFilters.sizes.map((size: string) => (
            <label key={size}>
              <input
                type="checkbox"
                checked={selectedFilters.size?.includes(size)}
                onChange={() => handleCheckbox("size", size)}
              />
              {size}
            </label>
          ))}
        </div>
      )}

      {/* COLOR */}
      {availableFilters.colors?.length > 0 && (
        <div className="filterBlock">
          <h4>Color</h4>
          <div className="colorGrid">
            {availableFilters.colors.map((color: any, index: number) => (
              <label key={`${color.color}-${index}`}>
                <input
                  type="checkbox"
                  checked={selectedFilters.color?.includes(color.color)}
                  onChange={() => handleCheckbox("color", color.color)}
                />
                <span className="colorDot" style={{ background: color.colorCode }} />
                <span className="colorName">{color.color}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* FABRIC */}
      {availableFilters.fabric?.length > 0 && (
        <div className="filterBlock">
          <h4>Fabric</h4>
          {availableFilters.fabric.map((f: string) => (
            <label key={f}>
              <input
                type="checkbox"
                checked={selectedFilters.fabric?.includes(f)}
                onChange={() => handleCheckbox("fabric", f)}
              />
              {f}
            </label>
          ))}
        </div>
      )}

      {/* FIT */}
      {availableFilters.fitType?.length > 0 && (
        <div className="filterBlock">
          <h4>Fit</h4>
          {availableFilters.fitType.map((f: string) => (
            <label key={f}>
              <input
                type="checkbox"
                checked={selectedFilters.fit?.includes(f)}
                onChange={() => handleCheckbox("fit", f)}
              />
              {f}
            </label>
          ))}
        </div>
      )}

      {/* NECKLINE */}
      {availableFilters.neckline?.length > 0 && (
        <div className="filterBlock">
          <h4>Neckline</h4>
          {availableFilters.neckline.map((n: string) => (
            <label key={n}>
              <input
                type="checkbox"
                checked={selectedFilters.neckline?.includes(n)}
                onChange={() => handleCheckbox("neckline", n)}
              />
              {n}
            </label>
          ))}
        </div>
      )}

      {/* SLEEVE */}
      {availableFilters.sleeveType?.length > 0 && (
        <div className="filterBlock">
          <h4>Sleeve Type</h4>
          {availableFilters.sleeveType.map((s: string) => (
            <label key={s}>
              <input
                type="checkbox"
                checked={selectedFilters.sleeve?.includes(s)}
                onChange={() => handleCheckbox("sleeve", s)}
              />
              {s}
            </label>
          ))}
        </div>
      )}

      {/* WAIST */}
      {availableFilters.waistType?.length > 0 && (
        <div className="filterBlock">
          <h4>Waist Type</h4>
          {availableFilters.waistType.map((w: string) => (
            <label key={w}>
              <input
                type="checkbox"
                checked={selectedFilters.waist?.includes(w)}
                onChange={() => handleCheckbox("waist", w)}
              />
              {w}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}