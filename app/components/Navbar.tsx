"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useCart } from "@/context/CartContext";
import {
  FaSearch,
  FaRegUser,
  FaChevronDown,
  FaBars,
  FaTimes,
  FaTag,
  FaShippingFast,
  FaBolt,
} from "react-icons/fa";
import { FiShoppingCart } from "react-icons/fi";
import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const { cartCount } = useCart();

  const [categories, setCategories] = useState<any[]>([]);
  const [catLoading, setCatLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [occasions, setOccasions] = useState<string[]>([]);

  const { data: session } = useSession();
  

  const user = session?.user;

  const formatNameFromEmail = (
    email?: string | null
  ) => {
    if (!email) return "";

    const base = email.split("@")[0];

    return base
      .replace(/[0-9._]/g, " ")
      .trim()
      .replace(/\s+/g, " ")
      .split(" ")
      .map(
        (w) =>
          w.charAt(0).toUpperCase() + w.slice(1)
      )
      .join(" ");
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setCatLoading(true);

        // Categories
        const res = await fetch("/api/categories");
        const data = await res.json();

        if (data.success) {
          setCategories(data.data);
        }

        // Occasions
        const occRes = await fetch(
          "/api/products/occasion"
        );

        const occData = await occRes.json();

        console.log("OCCASIONS:", occData);

        if (occData.success) {
          setOccasions(occData.data);
        }
      } catch (err) {
        console.error("Failed to fetch navbar data");
      } finally {
        setCatLoading(false);
      }
    };

    fetchData();
  }, []);
useEffect(() => {
  if (open) {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
  }

  return () => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
  };
}, [open]);

  const displayName = formatNameFromEmail(
    user?.email
  );
  const formatOccasion = (occasion: string) => {
  return occasion
    .split("-")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1)
    )
    .join(" ");
};

  const CategorySkeleton = ({
    count = 5,
  }: {
    count?: number;
  }) => {
    return (
      <>
        {Array.from({ length: count }).map(
          (_, i) => (
            <div
              key={i}
              className="cat-skeleton"
            />
          )
        )}
      </>
    );
  };
const handleSearch = (e: React.FormEvent) => {
  e.preventDefault();
  
  if (searchQuery.trim().length === 0) return;

  // Navigate using new search route
  window.location.href = `/products?search=${encodeURIComponent(searchQuery.trim())}`;
};
  return (
    <header className="navbar-wrapper">
      {/* 🔴 TOPBAR */}
      <div className="topbar">
        <div className="topbar-track">
          {[...Array(4)].map((_, i) => (
           <div className="topbar-content" key={i}>
  <span className="offer">
    <FaBolt /> New Season Collection Now Live
  </span>

  <span className="dot">•</span>

  <span className="offer">
    <FaShippingFast /> Fast & Secure Worldwide Shipping
  </span>

  <span className="dot">•</span>

  <span className="offer">
    <FaTag /> Premium Quality, Crafted to Last
  </span>

  <span className="dot">•</span>
</div>
          ))}
        </div>
      </div>

      {/* ⚪ MAIN NAVBAR */}
      <div className="navbar-main">
        <div className="container">
          {/* LEFT */}
          <div className="nav-left">
            {/* DESKTOP SEARCH */}
            {/* DESKTOP SEARCH */}
<div className="search-box">
  <FaSearch className="icon" />
  
  <form onSubmit={handleSearch} className="search-form">
    <input
      type="text"
      placeholder="Search dresses, sarees, suits..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
    />
  </form>
</div>

            {/* MOBILE MENU */}
            <FaBars
              className="hamburger"
              onClick={() => setOpen(true)}
            />
          </div>

          {/* CENTER */}
     {/* CENTER */}
<div className="nav-center">
  <Link href="/">
    <Image
      src="/imgs/ethniq-logo-new.png"
      alt="Logo"
      width={160}     // Reduced from 200
      height={36}     // Reduced from 40
      priority
    />
  </Link>
</div>

          {/* RIGHT */}
          <div className="nav-right">
            {user ? (
              <Link
                href="/account"
                className="user-logged"
              >
                <div className="avatar-wrapper">
                  <FaRegUser className="nav-icon avatar-icon" />

                  <span className="online-dot" />
                </div>

                <span className="hello-text">
                  Hello,{" "}
                  <span className="user-name">
                    {displayName}!
                  </span>
                </span>
              </Link>
            ) : (
              <Link href="/user/auth">
                <FaRegUser className="nav-icon" />
              </Link>
            )}

            <Link
              href="/cart"
              className="cart-icon-wrapper"
            >
              <div className="cart-icon">
                <FiShoppingCart className="nav-icon" />

                {cartCount > 0 && (
                  <span className="cart-badge">
                    {cartCount > 9
                      ? "9+"
                      : cartCount}
                  </span>
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>

      <nav className="nav-links">
        <div className="container links-container">
          <Link href="/products/new-arrivals">
            New Arrivals
          </Link>

          <Link href="/products/featured">
            Featured Collections
          </Link>

          <Link href="/products">
            All Products
          </Link>

          {/* CATEGORY DROPDOWN */}
          <div className="dropdown">
            <span className="dropdown-title">
              Shop by Category{" "}
              <FaChevronDown className="chevron" />
            </span>

            <div className="dropdown-menu">
              {catLoading ? (
                <CategorySkeleton count={6} />
              ) : (
                categories.map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/category/${cat.slug}`}
                  >
                    {cat.name}
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* SALE */}
          <Link href="/products/sale">
            Sale
          </Link>

          {/* OCCASION DROPDOWN */}
          <div className="dropdown">
            <span className="dropdown-title">
              Shop by Occasion{" "}
              <FaChevronDown className="chevron" />
            </span>

            <div className="dropdown-menu">
              {occasions.length > 0 ? (
                occasions.map((occasion) => (
                  <Link
                    key={occasion}
                    href={`/products/occasion/${encodeURIComponent(
                      occasion.toLowerCase()
                    )}`}
                  >
                {formatOccasion(occasion)}
                  </Link>
                ))
              ) : (
                <p className="emptyOccasion">
                  No occasions found
                </p>
              )}
            </div>
          </div>

          <Link href="/shipping-policy">
            Shipping & Delivery
          </Link>
        </div>
      </nav>

      {/* OVERLAY */}
      {open && (
        <div
          className="sidebar-overlay"
          onClick={() => setOpen(false)}
        />
      )}

      {/* 📱 MOBILE SIDEBAR */}
      <div
        className={`sidebar ${
          open ? "open" : ""
        }`}
      >
        <div className="sidebar-header">
          <FaTimes
            className="close-btn"
            onClick={() => setOpen(false)}
          />
        </div>

       {/* SHOP SECTION */}
<div className="sidebarOccasions">
  <p className="sidebarOccasionTitle">
    Shop
  </p>

  <Link
    href="/products/new-arrivals"
    onClick={() => setOpen(false)}
  >
    New Arrivals
  </Link>

  <Link
    href="/products/featured"
    onClick={() => setOpen(false)}
  >
    Featured Collections
  </Link>

  <Link
    href="/products"
    onClick={() => setOpen(false)}
  >
    All Products
  </Link>

  <Link
    href="/products/sale"
    onClick={() => setOpen(false)}
  >
    Sale
  </Link>
  <Link
  href="/shipping-policy"
  onClick={() => setOpen(false)}
>
  Shipping & Delivery
</Link>
</div>

        {/* MOBILE CATEGORIES */}
        {catLoading ? (
          <CategorySkeleton count={6} />
        ) : (
          categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/category/${cat.slug}`}
              onClick={() => setOpen(false)}
            >
              {cat.name}
            </Link>
          ))
        )}

  

   <div className="sidebarOccasions">
  <p className="sidebarOccasionTitle">
    Shop by Occasion
  </p>

  {occasions.length > 0 ? (
    occasions.map((occasion) => (
      <Link
        key={occasion}
        href={`/products/occasion/${encodeURIComponent(
          occasion.toLowerCase()
        )}`}
        onClick={() => setOpen(false)}
      >
        {formatOccasion(occasion)}
      </Link>
    ))
  ) : (
    <p className="emptyOccasion">
      No occasions found
    </p>
  )}
</div>
      </div>
    </header>
  );
}