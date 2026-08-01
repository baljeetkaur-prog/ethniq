"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import "./DeleteProduct.css";

export default function DeletePage() {
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("id");

  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!id) return;

    setLoading(true);

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        alert("Product deleted successfully");
        router.push("/admin/products");
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="delete-overlay">
      <div className="delete-modal">
        <h2>Confirm Delete</h2>
        <p>Are you sure you want to delete this product?</p>

        <div className="delete-actions">
          <button
            className="cancel-btn"
            onClick={() => router.back()}
          >
            Cancel
          </button>

          <button
            className="delete-btn"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}