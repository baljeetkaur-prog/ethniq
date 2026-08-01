"use client";

import { useEffect, useState } from "react";

export default function AdminPromoPage() {
  const [promos, setPromos] = useState<any[]>([]);

  const [form, setForm] = useState({
    code: "",
    discountType: "percentage",
    discountValue: "",
    minimumOrderAmount: "",
    maximumDiscount: "",
    usageLimit: "",
    startDate: "",
    expiryDate: "",
  });

  const fetchPromos = async () => {
    const res = await fetch("/api/admin/promos");
    const data = await res.json();

    if (data.success) {
      setPromos(data.promos);
    }
  };

  useEffect(() => {
    fetchPromos();
  }, []);

  const createPromo = async () => {
    const res = await fetch("/api/admin/promos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...form,
        discountValue: Number(form.discountValue),
        minimumOrderAmount: Number(form.minimumOrderAmount),
        maximumDiscount: form.maximumDiscount
          ? Number(form.maximumDiscount)
          : null,
        usageLimit: form.usageLimit
          ? Number(form.usageLimit)
          : undefined,
      }),
    });

    const data = await res.json();

    alert(data.message);

    if (data.success) {
      setForm({
        code: "",
        discountType: "percentage",
        discountValue: "",
        minimumOrderAmount: "",
        maximumDiscount: "",
        usageLimit: "",
        startDate: "",
        expiryDate: "",
      });

      fetchPromos();
    }
  };

  return (
    <div style={{ padding: 30 }}>

      <h1>Promo Codes</h1>

      <div
        style={{
          display: "grid",
          gap: 10,
          maxWidth: 500,
          marginTop: 20,
        }}
      >
        <input
          placeholder="Promo Code"
          value={form.code}
          onChange={(e) =>
            setForm({
              ...form,
              code: e.target.value,
            })
          }
        />

        <select
          value={form.discountType}
          onChange={(e) =>
            setForm({
              ...form,
              discountType: e.target.value,
            })
          }
        >
          <option value="percentage">
            Percentage
          </option>

          <option value="fixed">
            Fixed Amount
          </option>
        </select>

        <input
          placeholder="Discount Value"
          value={form.discountValue}
          onChange={(e) =>
            setForm({
              ...form,
              discountValue: e.target.value,
            })
          }
        />

        <input
          placeholder="Minimum Order"
          value={form.minimumOrderAmount}
          onChange={(e) =>
            setForm({
              ...form,
              minimumOrderAmount: e.target.value,
            })
          }
        />

        <input
          placeholder="Maximum Discount"
          value={form.maximumDiscount}
          onChange={(e) =>
            setForm({
              ...form,
              maximumDiscount: e.target.value,
            })
          }
        />

        <input
          placeholder="Usage Limit"
          value={form.usageLimit}
          onChange={(e) =>
            setForm({
              ...form,
              usageLimit: e.target.value,
            })
          }
        />

        <label>Start Date</label>

        <input
          type="date"
          value={form.startDate}
          onChange={(e) =>
            setForm({
              ...form,
              startDate: e.target.value,
            })
          }
        />

        <label>Expiry Date</label>

        <input
          type="date"
          value={form.expiryDate}
          onChange={(e) =>
            setForm({
              ...form,
              expiryDate: e.target.value,
            })
          }
        />

        <button onClick={createPromo}>
          Create Promo Code
        </button>
      </div>

      <hr style={{ margin: "40px 0" }} />

      <table
        border={1}
        cellPadding={10}
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <thead>
          <tr>
            <th>Code</th>
            <th>Type</th>
            <th>Value</th>
            <th>Min Order</th>
            <th>Used</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {promos.map((promo) => (
            <tr key={promo._id}>
              <td>{promo.code}</td>

              <td>{promo.discountType}</td>

              <td>{promo.discountValue}</td>

              <td>€{promo.minimumOrderAmount}</td>

              <td>
                {promo.usedCount}/{promo.usageLimit}
              </td>

              <td>
                {promo.active ? "Active" : "Inactive"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}