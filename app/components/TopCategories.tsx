"use client";

import Image from "next/image";
import "./TopCategories.css";
import Link from "next/link";
const categories = [
  {
    name: "Bridal",
    img: "/imgs/bridal.webp",
    link: "/category/bridal-wear",
  },
  {
    name: "Lehenga",
    img: "/imgs/lehenga.webp",
    link: "/category/lehengas",
  },
  {
    name: "Saree",
    img: "/imgs/saree.jpg",
    link: "/category/sarees",
  },
  {
    name: "Dupatta",
    img: "/imgs/dupatta.jpg",
    link: "/category/dupattas",
  },
  {
    name: "Western Wear",
    img: "/imgs/western_wear.png",
    link: "/category/western-wear",
  },
];

export default function TopCategories() {
  return (
    <section className="topCategoriesSection">
      <div className="topCategoriesWrapper">

        <div className="categoriesGrid">
          {categories.map((cat, index) => (
           <Link href={cat.link} className="categoryCard" key={index}>
  <div className="categoryCircle">
    <Image
      src={cat.img}
      alt={cat.name}
      fill
      className="categoryImage"
    />
  </div>
  <p className="categoryName">{cat.name}</p>
</Link>
          ))}
        </div>
      </div>
    </section>
  );
}