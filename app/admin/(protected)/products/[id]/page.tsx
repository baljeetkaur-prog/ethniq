"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function AdminProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      const res = await fetch(`/api/products/${id}`);
      const data = await res.json();

      if (data.success) {
        setProduct(data.data);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  if (!product) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Admin Product View</h1>

      {/* ===================== */}
      {/* BASIC INFO */}
      {/* ===================== */}
      <h2>{product.name}</h2>

      <p><b>ID:</b> {product._id}</p>
      <p><b>Slug:</b> {product.slug}</p>
      <p><b>Status:</b> {product.isActive ? "Active" : "Inactive"}</p>

      {/* ===================== */}
      {/* CATEGORY + PRICING */}
      {/* ===================== */}
      <p><b>Category:</b> {product.category?.name}</p>

      <p>
        <b>Price:</b> ₹{product.discountedPrice || product.originalPrice}
      </p>

      <p><b>Original Price:</b> ₹{product.originalPrice}</p>
      <p><b>Discounted Price:</b> ₹{product.discountedPrice}</p>

      <p><b>Total Stock:</b> {product.totalStock}</p>

      {/* ===================== */}
      {/* DESCRIPTION */}
      {/* ===================== */}
      <h3>Description</h3>
      <p>{product.description}</p>

      <h3>Specifications</h3>
      <p>{product.specifications}</p>

      {/* ===================== */}
      {/* ATTRIBUTES */}
      {/* ===================== */}
      <h3>Attributes</h3>

      <p><b>Fabric:</b> {product.fabric}</p>
      <p><b>Neckline:</b> {product.neckline}</p>
      <p><b>Sleeve Type:</b> {product.sleeveType}</p>
      <p><b>Waist Type:</b> {product.waistType}</p>
      <p><b>Fit Type:</b> {product.fitType}</p>
      <p><b>Occasion:</b> {product.occasion}</p>

      {/* ===================== */}
      {/* PRIMARY IMAGE */}
      {/* ===================== */}
      <h3>Primary Image</h3>
      <img
        src={product.primaryImage?.url}
        width={200}
        style={{ borderRadius: 10 }}
      />

      {/* ===================== */}
      {/* VARIANTS */}
      {/* ===================== */}
      <h3 style={{ marginTop: 30 }}>Variants</h3>

      {product.variants?.map((v: any, i: number) => (
        <div
          key={i}
          style={{
            border: "1px solid #ddd",
            padding: 15,
            marginBottom: 15,
            borderRadius: 8,
          }}
        >
          {/* COLOR INFO */}
          <h4>
            Color: {v.color} ({v.colorCode})
          </h4>

          {/* IMAGES */}
          <div style={{ display: "flex", gap: 10 }}>
            {v.images?.map((img: any, j: number) => (
              <img
                key={j}
                src={img.url}
                width={100}
                style={{ borderRadius: 8 }}
              />
            ))}
          </div>

          {/* SIZES */}
          <h5 style={{ marginTop: 10 }}>Sizes</h5>

          {v.sizes?.map((s: any, j: number) => (
            <p key={j}>
              {s.size} — Stock: <b>{s.stock}</b>
            </p>
          ))}
        </div>
      ))}

      {/* ===================== */}
      {/* TIMESTAMPS */}
      {/* ===================== */}
      <h3>Meta</h3>

      <p>
        <b>Created:</b>{" "}
        {new Date(product.createdAt).toLocaleString()}
      </p>

      <p>
        <b>Updated:</b>{" "}
        {new Date(product.updatedAt).toLocaleString()}
      </p>
    </div>
  );
}