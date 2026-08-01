"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import "./FeaturedCategory.css";

export default function FeaturedCategory() {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch("/api/categories/featured");
        const data = await res.json();

        if (data.success) {
          setCategories(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch featured categories");
      }
    };

    fetchFeatured();
  }, []);

  return (
    <section className="featcatSection">
      <div className="featcatWrapper">

        <h2 className="featcatTitle">
          Explore Featured Category
        </h2>

        <div className="featcatGrid">
          {categories.map((item) => (
            <Link
              href={`/category/${item.slug}`}
              className="featcatCard"
              key={item._id}
            >

              <div className="featcatImageBox">

                <Image
                  src={item.image?.url}
                  alt={item.name}
                  fill
                  className="featcatImage"
                />

                <div className="featcatOverlay" />

                <div className="featcatName">
                  {item.name}
                </div>

              </div>

            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}