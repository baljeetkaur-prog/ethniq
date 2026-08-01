"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaSignOutAlt, FaPlus, FaBox, FaTags, FaReceipt } from "react-icons/fa";
import Image from "next/image";
import "./Dashboard.css";

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const res = await fetch("/api/admin/me", { credentials: "include" });
      if (!res.ok) {
        router.replace("/admin/login");
        return;
      }
      setLoading(false);
    };
    checkAuth();
  }, [router]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  if (loading) return <div className="loading">Checking authentication...</div>;

  return (
    <div className="adminDashboard">
      {/* Top Navbar */}
      <nav className="adminNavbar">
        <div className="navLeft">
          <Image
            src="/imgs/ethniq-logo-new.png"
            alt="Ethniq Logo"
            width={110}     // Reduced size
            height={46}
            priority
          />
        </div>

        <button onClick={logout} className="logoutBtn">
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </nav>

      <div className="dashboardContainer">
        {/* Sidebar */}
        <aside className="adminSidebar">
          <h3>Navigation</h3>
          <ul>
            <li onClick={() => router.push("/admin/products")}>
              <FaPlus /> Add Product
            </li>
            <li onClick={() => router.push("/admin/products/view")}>
              <FaBox /> View Products
            </li>
            <li onClick={() => router.push("/admin/categories")}>
              <FaTags /> Manage Categories
            </li>
            <li onClick={() => router.push("/admin/orders")}>
              <FaReceipt /> Manage Orders
            </li>
          </ul>
        </aside>

        {/* Main Content */}
        <main className="dashboardMain">
          <div className="welcomeCard">
            <h2>Welcome back, Admin 👋</h2>
            <p>Manage your Ethniq store from here.</p>
          </div>

          <h3 className="sectionTitle">Quick Actions</h3>

          <div className="quickActions">
            <div className="actionCard" onClick={() => router.push("/admin/products")}>
              <FaPlus className="actionIcon" />
              <h4>Add New Product</h4>
              <p>Create and publish new items</p>
            </div>

            <div className="actionCard" onClick={() => router.push("/admin/products/view")}>
              <FaBox className="actionIcon" />
              <h4>View All Products</h4>
              <p>Browse and manage inventory</p>
            </div>

            <div className="actionCard" onClick={() => router.push("/admin/categories")}>
              <FaTags className="actionIcon" />
              <h4>Categories</h4>
              <p>Organize product categories</p>
            </div>

            <div className="actionCard" onClick={() => router.push("/admin/orders")}>
              <FaReceipt className="actionIcon" />
              <h4>Orders</h4>
              <p>Track and fulfill orders</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}