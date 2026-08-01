"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import "./Carousel.css";
import Link from "next/link";

const images = [
  "/imgs/banner1.png",
  "/imgs/bannernew_2.png",
  "/imgs/bannernew_3.png",
  "/imgs/bannernew_4.png"
];

export default function Carousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  const goToSlide = (index: number) => {
    setCurrent(index);
  };

  return (
<div className="carousel">
  <div
    className="carousel-track"
    style={{ transform: `translateX(-${current * 100}%)` }}
  >
    {images.map((img, index) => (
      <div className="carousel-slide" key={index}>
    <Image
  src={img}
  alt={`slide-${index}`}
  width={1920}
  height={800}
  priority={index === 0}
  className="carousel-image"
/>

        <div className="carousel-content-wrapper">
          
          {index === 0 && (
            <div className="carousel-overlay">

              <p className="carousel-intro">Introducing</p>

              <div className="carousel-brand-logo">
                <Image
                  src="/imgs/ethniqlogo.png"
                  alt="Ethniq"
                  width={400}
                  height={90}
                />
              </div>

              <p className="carousel-tagline">
                New season • New Expression of Elegance
              </p>

             <Link href="/category/western-wear">
  <button className="carousel-cta">
    Explore Collection
  </button>
</Link>

            </div>
          )}
          {index === 1 && (
<div className="carousel-left-overlay">

 <p className="carousel-left-subtitle">
  New Styles For You
</p>

<h2 className="carousel-left-title">
  Chic, Elegant Western Wear
</h2>

<p className="carousel-left-desc">
  Discover modern silhouettes crafted with premium fabrics and timeless style.
</p>

<Link href="/products/occasion/casual-wear">
  <button className="carousel-left-cta">
    Discover Now
  </button>
</Link>

</div>
)}
{index === 2 && (
  <div className="carousel-third-overlay">

  <p className="carousel-third-title">
  New Looks with Ethniq
</p>

<p className="carousel-third-desc">
  Designed for confidence, tailored with modern style and effortless charm.
</p>

<div className="carousel-third-line" />

<p className="carousel-third-highlight">
  Ready to Wear
</p>

<Link href="/products/sale">
  <button className="carousel-third-cta">
    Shop Now
  </button>
</Link>

  </div>
)}
{index === 3 && (
  <div className="carousel-fourth-overlay">

    <p className="carousel-fourth-subtitle">
      Timeless Craft
    </p>

    <h2 className="carousel-fourth-title">
      Redefining Ethnic Elegance
    </h2>

    <p className="carousel-fourth-desc">
      Crafted with precision and inspired by tradition, designed for modern expression.
    </p>

   <Link href="/category/sarees">
  <button className="carousel-fourth-cta">
    Explore Now
  </button>
</Link>

  </div>
)}

        </div>
      </div>
    ))}
    
  </div>

  {/* Dots */}
  <div className="carousel-dots">
    {images.map((_, index) => (
      <span
        key={index}
        className={`carousel-dot ${current === index ? "carousel-dot-active" : ""}`}
        onClick={() => goToSlide(index)}
      />
    ))}
  </div>
</div>
  );
}