"use client";

import { useEffect, useState } from "react";
import "./ViewProducts.css";
import { useRouter } from "next/navigation";
import { FaEdit, FaTrash } from "react-icons/fa";

export default function ViewProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();

        if (data.success) {
          setProducts(data.data);
        }
      } catch (err) {
        console.log("Error fetching products", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="vp-wrapper">
      <h1 className="vp-title">All Products</h1>

      {loading ? (
        <p>Loading...</p>
      ) : products.length === 0 ? (
        <p>No products found</p>
      ) : (
        <div className="vp-table-wrap">
          <table className="vp-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Total Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  {/* NAME */}
                  <td
                    onClick={() =>
                      router.push(`/admin/products/${p._id}`)
                    }
                    style={{ cursor: "pointer", color: "blue" }}
                  >
                    {p.name}
                  </td>

                  {/* CATEGORY */}
                  <td>{p.category?.name || "N/A"}</td>

                  {/* PRICE */}
                  <td>
                    ₹{p.discountedPrice || p.originalPrice}
                  </td>

                  {/* STOCK (FIXED) */}
                  <td>{p.totalStock}</td>

                  {/* ACTIONS */}
                  <td className="vp-actions">
                    <FaEdit
                      className="vp-icon edit"
                      onClick={() =>
                        router.push(
                          `/admin/products/edit/${p._id}`
                        )
                      }
                    />

                    <FaTrash
                      className="vp-icon delete"
                      onClick={() =>
                        router.push(
                          `/admin/products/delete?id=${p._id}`
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}