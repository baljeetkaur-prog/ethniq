"use client";

import { useEffect, useState } from "react";

type Order = {
  _id: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  guest?: { name?: string };
  shippingAddress?: { fullName?: string };

  items: Array<{
    name: string;
    size?: string;
    variant?: { color?: string };
    returnRequest?: {
      type: string;
      status: string;
      reason?: string;
    };
  }>;
};

export default function AdminOrdersPage() {

  const [orders, setOrders] = useState<Order[]>([]);

  const [loading, setLoading] =
    useState(true);
    const [filter, setFilter] = useState<"all" | "returns">("all");

  const fetchOrders = async () => {

    try {

      const res = await fetch(
        "/api/admin/orders"
      );

      const data = await res.json();

      if (data.success) {
        setOrders(data.orders);
      }

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (
    id: string,
    orderStatus: string
  ) => {

    try {

      const res = await fetch(
        `/api/admin/orders/${id}`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            orderStatus,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        fetchOrders();
      }

    } catch (err) {

      console.error(err);
    }
  };
 const updateReturnStatus = async (
  orderId: string, 
  itemIndex: number, 
newStatus:
  | "approved"
  | "rejected"
  | "picked"
  | "received"
  | "refunded"
  | "exchange_shipped"
  | "completed"
)=> {
    if (!confirm(`Are you sure you want to ${newStatus} this return?`)) return;

    try {
      const res = await fetch(`/api/admin/returns/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemIndex,
          status: newStatus,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert(`Return ${newStatus} successfully!`);
        fetchOrders(); // refresh the list
      } else {
        alert(data.message || "Failed to update");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };
    // Filter orders that have return requests
  const displayedOrders = filter === "returns"
    ? orders.filter(order => 
        order.items.some(item => item.returnRequest?.status)
      )
    : orders;

    if (loading) {
    return <p>Loading orders...</p>;
  }

  return (
    <div style={{ padding: 20 }}>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1>Manage Orders</h1>

        <div style={{ display: "flex", gap: 10 }}>
          <button 
            onClick={() => setFilter("all")}
            style={{ 
              padding: "8px 16px", 
              background: filter === "all" ? "#000" : "#ddd",
              color: filter === "all" ? "#fff" : "#000",
              border: "none",
              borderRadius: 6
            }}
          >
            All Orders
          </button>

          <button 
            onClick={() => setFilter("returns")}
            style={{ 
              padding: "8px 16px", 
              background: filter === "returns" ? "#000" : "#ddd",
              color: filter === "returns" ? "#fff" : "#000",
              border: "none",
              borderRadius: 6
            }}
          >
            Return Requests
          </button>

          <a 
            href="/admin/returns"
            style={{ 
              padding: "8px 16px", 
              background: "#3b82f6",
              color: "#fff",
              textDecoration: "none",
              borderRadius: 6
            }}
          >
            Go to Returns Dashboard
          </a>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {displayedOrders.map((order) => {
          const hasReturn = order.items.some(item => item.returnRequest?.status);

          return (
            <div
              key={order._id}
              style={{
                border: "1px solid #ddd",
                padding: 20,
                borderRadius: 10,
                background: hasReturn ? "#fffbeb" : "white", // Light yellow highlight
              }}
            >

              <p><strong>Order ID:</strong> {order._id}</p>
              <p>
                <strong>Customer:</strong>{" "}
                {order.shippingAddress?.fullName || order.guest?.name || "Registered User"}
              </p>
              <p><strong>Total:</strong> €{order.totalAmount}</p>
              <p><strong>Items:</strong> {order.items.length}</p>
              <p><strong>Placed:</strong> {new Date(order.createdAt).toLocaleString()}</p>

              {/* Return Request Highlight */}
                           {/* Return Request Highlight */}
              {hasReturn && (
                <div style={{ 
                  margin: "12px 0", 
                  padding: "12px", 
                  background: "#fef3c7", 
                  borderRadius: 8,
                  border: "1px solid #f59e0b"
                }}>
                  <strong>🔄 Return / Exchange Requested</strong>
                  
                  {order.items.map((item: any, index: number) => 
                    item.returnRequest?.status && (
                      <div key={index} style={{ margin: "10px 0", padding: "8px", background: "white", borderRadius: 6 }}>
                        <p>
                          <strong>{item.name}</strong> — {item.size} • {item.variant?.color}
                        </p>
                        <p><strong>Reason:</strong> {item.returnRequest.reason || "Not given"}</p>
                        <p><strong>Type:</strong> {item.returnRequest.type.toUpperCase()}</p>

                      
                        <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>

  {item.returnRequest.status === "requested" && (
    <>
      <button
        onClick={() =>
          updateReturnStatus(order._id, index, "approved")
        }
        style={{
          background: "#16a34a",
          color: "white",
          padding: "6px 14px",
          border: "none",
          borderRadius: 6,
          cursor: "pointer"
        }}
      >
        ✅ Approve
      </button>

      <button
        onClick={() =>
          updateReturnStatus(order._id, index, "rejected")
        }
        style={{
          background: "#ef4444",
          color: "white",
          padding: "6px 14px",
          border: "none",
          borderRadius: 6,
          cursor: "pointer"
        }}
      >
        ❌ Reject
      </button>
    </>
  )}

  {item.returnRequest.status === "approved" && (
    <button
      onClick={() =>
        updateReturnStatus(order._id, index, "picked")
      }
      style={{
        background: "#2563eb",
        color: "white",
        padding: "6px 14px",
        border: "none",
        borderRadius: 6,
        cursor: "pointer"
      }}
    >
      📦 Mark Picked
    </button>
  )}

  {item.returnRequest.status === "picked" && (
    <button
      onClick={() =>
        updateReturnStatus(order._id, index, "received")
      }
      style={{
        background: "#7c3aed",
        color: "white",
        padding: "6px 14px",
        border: "none",
        borderRadius: 6,
        cursor: "pointer"
      }}
    >
      📥 Mark Received
    </button>
  )}

{item.returnRequest.status === "received" &&
 item.returnRequest.type === "exchange" && (
  
    <button
      onClick={() =>
        updateReturnStatus(
          order._id,
          index,
          "exchange_shipped"
        )
      }
      style={{
        background: "#f59e0b",
        color: "white",
        padding: "6px 14px",
        border: "none",
        borderRadius: 6,
        cursor: "pointer"
      }}
    >
      🚚 Exchange Shipped
    </button>
)}
{item.returnRequest.status === "exchange_shipped" && (
  <button
    onClick={() =>
      updateReturnStatus(
        order._id,
        index,
        "completed"
      )
    }
    style={{
      background: "#059669",
      color: "white",
      padding: "6px 14px",
      border: "none",
      borderRadius: 6,
      cursor: "pointer"
    }}
  >
    ✅ Exchange Complete
  </button>
)}
{item.returnRequest.status === "received" &&
 item.returnRequest.type === "return" && (
  <button
    onClick={() =>
      updateReturnStatus(
        order._id,
        index,
        "refunded"
      )
    }
    style={{
      background: "#16a34a",
      color: "white",
      padding: "6px 14px",
      border: "none",
      borderRadius: 6,
      cursor: "pointer"
    }}
  >
    💰 Issue Refund
  </button>
)}
{item.returnRequest.status === "refunded" && (
  <button
    onClick={() =>
      updateReturnStatus(
        order._id,
        index,
        "completed"
      )
    }
    style={{
      background: "#059669",
      color: "white",
      padding: "6px 14px",
      border: "none",
      borderRadius: 6,
      cursor: "pointer"
    }}
  >
    ✅ Close Return
  </button>
)}

</div>

                       {item.returnRequest.status !== "requested" && (
  <p
    style={{
      color:
        item.returnRequest.status === "rejected"
          ? "red"
          : "green",
      fontWeight: "bold",
      marginTop: 10
    }}
  >
    Status:{" "}
    {item.returnRequest.status
      .replace("_", " ")
      .toUpperCase()}
  </p>
)}
                      </div>
                    )
                  )}
                </div>
              )}
              <br />

              <select
                value={order.orderStatus}
                onChange={(e) => updateStatus(order._id, e.target.value)}
                style={{ padding: "8px 12px", fontSize: "16px" }}
              >
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>

            </div>
          );
        })}

        {displayedOrders.length === 0 && <p>No orders found.</p>}

      </div>
    </div>
  );
}