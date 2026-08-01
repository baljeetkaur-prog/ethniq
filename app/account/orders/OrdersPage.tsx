"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import OrdersSkeleton from "./OrdersSkeleton";

import Image from "next/image";

import "./OrdersPage.css";
import { FiHeadphones } from "react-icons/fi";

type OrderItem = {
  productId: string;
  name: string;
  quantity: number;
  variant?: {
    image?: string;
    color?: string;
  };
  size?: string;
  price: number;
  returnRequest?: {
    type?: string;
    status?: string;
    reason?: string;
  };
};

type Order = {
  _id: string;
  totalAmount: number;
  paidAmount: number;
  discountAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: OrderItem[];
};

export default function OrdersPage() {
  const [currentPage, setCurrentPage] =
  useState(1);

const ordersPerPage = 10;


  const [orders, setOrders] =
    useState<Order[]>([]);

  const [loading, setLoading] =
    useState(true);
    // Add this new state
const [activeFilter, setActiveFilter] = useState<"all" | "processing" | "shipped" | "delivered" | "returns">("all");

  const [reviewOpen, setReviewOpen] =
    useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState("");

  const [selectedOrder, setSelectedOrder] =
    useState("");

  const [rating, setRating] =
    useState(5);

  const [comment, setComment] =
    useState("");
      const [returnOpen, setReturnOpen] =
  useState(false);

const [selectedItem, setSelectedItem] =
  useState<any>(null);

const [returnType, setReturnType] =
  useState("return");

const [returnReason, setReturnReason] =
  useState("");

const [exchangeSize, setExchangeSize] =
  useState("");

const [exchangeColor, setExchangeColor] =
  useState("");

  useEffect(() => {

    const fetchOrders = async () => {

      try {

        const res = await fetch(
          "/api/orders/user",
          {
            cache: "no-store",
          }
        );

        const data = await res.json();

        if (data.success) {
          setOrders(data.orders || []);
        }

      } catch (err) {

        console.error(err);

      } finally {

        setLoading(false);
      }
    };

    fetchOrders();

  }, []);

  const openReviewModal = (
    productId: string,
    orderId: string
  ) => {

    setSelectedProduct(productId);

    setSelectedOrder(orderId);

    setReviewOpen(true);
  };

  const submitReview = async () => {

    try {

      const res = await fetch(
        "/api/reviews",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            productId: selectedProduct,
            orderId: selectedOrder,
            rating,
            comment,
          }),
        }
      );

      const data = await res.json();

      if (!data.success) {
        alert(data.message);
        return;
      }

      alert("Review submitted");

      setReviewOpen(false);

      setComment("");

      setRating(5);

    } catch (err) {

      console.error(err);

      alert("Failed to submit review");
    }
  };

if (loading) {
  return <OrdersSkeleton />;
}

const openReturnModal = (orderId: string, item: any) => {
  setSelectedItem({
    orderId,
    productId: item.productId,
    size: item.size,
    color: item.variant?.color,
  });
  setReturnOpen(true);
};
const submitReturnRequest = async () => {

  try {

    const res = await fetch(
      "/api/orders/return",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          ...selectedItem,

          type: returnType,

          reason: returnReason,

          exchangeSize,

          exchangeColor,
        }),
      }
    );

    const data = await res.json();

    alert(data.message);

 if (data.success) {

  setReturnOpen(false);

  setReturnReason("");

  setExchangeSize("");

  setExchangeColor("");

  setReturnType("return");

  setSelectedItem(null);
}

  } catch (err) {

    console.error(err);

    alert("Something went wrong");
  }
};
const getOrderDisplayStatus = (order: Order) => {
  const hasReturn = order.items.some(item => item.returnRequest?.status);

  if (hasReturn) {
    const returnItem = order.items.find(item => item.returnRequest?.status);
    const status = returnItem?.returnRequest?.status?.toLowerCase();

    let label = "RETURN REQUESTED";
    let bgColor = "#fff3cd";
    let textColor = "#856404";

    if (status === "received") {
      label = "RECEIVED";
      bgColor = "#d1fae5";
      textColor = "#065f46";
    } else if (status === "completed" || status === "refunded") {
      label = "REFUND PROCESSED";
      bgColor = "#d1fae5";
      textColor = "#065f46";
    } else if (status === "rejected") {
      label = "RETURN REJECTED";
      bgColor = "#f8d7da";
      textColor = "#721c24";
    } else if (status === "approved") {
      label = "RETURN APPROVED";
      bgColor = "#d1fae5";
      textColor = "#065f46";
    }

    return (
      <div 
        className="status-badge return-main-badge"
        style={{ background: bgColor, color: textColor }}
      >
        {label}
      </div>
    );
  }

  // Default order status
  let label = order.orderStatus.toUpperCase();
  let bgColor = "#fff5dd";
  let textColor = "#bc8500";

  if (order.orderStatus === "shipped") {
    bgColor = "#ebf3ff";
    textColor = "#0063d1";
  } else if (order.orderStatus === "delivered") {
    bgColor = "#e8fff0";
    textColor = "#00994d";
    label = "DELIVERED";
  } else if (order.orderStatus === "cancelled") {
    bgColor = "#ffe9e9";
    textColor = "#d70000";
  }

  return (
    <div 
      className="status-badge"
      style={{ background: bgColor, color: textColor }}
    >
      {label}
    </div>
  );
};
// Filter orders based on active filter
const filteredOrders = orders.filter((order) => {
  const hasReturn = order.items.some(item => item.returnRequest?.status);

  if (activeFilter === "all") return true;

  if (activeFilter === "returns") {
    return hasReturn;
  }

  // For Delivered, Shipped, Processing — exclude orders with return requests
  if (hasReturn) return false;

  return order.orderStatus.toLowerCase() === activeFilter;
});
const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
const indexOfLastOrder = currentPage * ordersPerPage;
const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

  return (

    <section className="orders-page">

      {/* HEADER */}

      <div className="orders-header">

        <h1>
          My Orders
        </h1>

        <p className="orders-subtext">
          Track, return or view details of your orders.
        </p>

      </div>

      {/* FILTERS */}

    {/* FILTERS */}
<div className="orders-filters">
  <button
    className={activeFilter === "all" ? "active" : ""}
    onClick={() => { setActiveFilter("all"); setCurrentPage(1); }}
  >
    All Orders
  </button>
  <button
    className={activeFilter === "processing" ? "active" : ""}
    onClick={() => { setActiveFilter("processing"); setCurrentPage(1); }}
  >
    Processing
  </button>
  <button
    className={activeFilter === "shipped" ? "active" : ""}
    onClick={() => { setActiveFilter("shipped"); setCurrentPage(1); }}
  >
    Shipped
  </button>
  <button
    className={activeFilter === "delivered" ? "active" : ""}
    onClick={() => { setActiveFilter("delivered"); setCurrentPage(1); }}
  >
    Delivered
  </button>
  <button
    className={activeFilter === "returns" ? "active" : ""}
    onClick={() => { setActiveFilter("returns"); setCurrentPage(1); }}
  >
    Returns
  </button>
</div>

      {filteredOrders.length === 0 ? (

        <div className="empty-orders">

         <h2>No Orders Found</h2>
<p>
  {activeFilter === "all"
    ? "Looks like you haven't placed any orders yet."
    : `No ${activeFilter} orders found.`}
</p>

          <Link
            href="/shop"
            className="shop-btn"
          >
            Start Shopping
          </Link>

        </div>

      ) : (

        <div className="orders-list">

          {currentOrders.map((order) => {

            const totalItems =
              order.items.reduce(
                (acc, item) =>
                  acc + (item.quantity || 1),
                0
              );

            return (

              <div
                key={order._id}
                className="order-card"
              >

                {/* LEFT */}

                <div className="order-left">

                  <div className="order-image">

                    <Image
                      src={
                        order.items[0]?.variant?.image ||
                        "/placeholder.png"
                      }
                      alt={
                        order.items[0]?.name ||
                        "Product"
                      }
                      width={130}
                      height={150}
                    />

                  </div>

                  <div className="order-details">

  <div className="order-top-line">
    <h3>Order</h3>
    <p className="order-id">#{order._id.slice(-8)}</p>
  </div>

  <div className="order-meta">
    <p>{new Date(order.createdAt).toLocaleDateString()}</p>
    <span />
    <p>{totalItems} items</p>
  </div>

  {/* Consolidated Status Badge - Left Side */}
  <div style={{ marginBottom: "12px" }}>
    {getOrderDisplayStatus(order)}
  </div>

  <p className="delivery-text">
    {order.orderStatus === "delivered"
      ? `Delivered on ${new Date(order.createdAt).toLocaleDateString()}`
      : order.orderStatus === "processing"
      ? "Expected delivery in 3-5 days"
      : order.orderStatus === "shipped"
      ? "Expected delivery tomorrow"
      : order.orderStatus === "cancelled"
      ? "Order Cancelled"
      : "Return requested"}
  </p>

</div>

                </div>

{/* RIGHT SIDE */}
<div className="order-right">

  <div>
   <h2 className="order-price">
  €{order.paidAmount ?? order.totalAmount}
</h2>
  </div>

{/* Show all items - Clean view */}
<div className="order-items-list" style={{ margin: "15px 0" }}>
  {order.items.map((item: any, index: number) => (
    <div key={index} style={{ 
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center",
      padding: "8px 0",
      borderBottom: index !== order.items.length - 1 ? "1px solid #eee" : "none"
    }}>
      <div>
        <strong>{item.name}</strong>
        <p style={{ fontSize: "14px", color: "#666", margin: "4px 0" }}>
          {item.size} • {item.variant?.color} × {item.quantity}
        </p>
      </div>
    </div>
  ))}
</div>

  <Link 
    href={`/account/orders/${order._id}`} 
    className="view-order-btn"
  >
    View Full Details
  </Link>
</div>

              </div>
            );
          })}

        </div>
        
      )}
      {/* PAGINATION */}

{totalPages > 1 && (

  <div className="orders-pagination">

    <button
      onClick={() =>
        setCurrentPage((prev) =>
          Math.max(prev - 1, 1)
        )
      }
      disabled={currentPage === 1}
      className="pagination-btn"
    >
      Prev
    </button>

    {Array.from(
      { length: totalPages },
      (_, index) => (

        <button
          key={index}
          onClick={() =>
            setCurrentPage(index + 1)
          }
          className={`pagination-number ${
            currentPage === index + 1
              ? "active"
              : ""
          }`}
        >
          {index + 1}
        </button>

      )
    )}

    <button
      onClick={() =>
        setCurrentPage((prev) =>
          Math.min(prev + 1, totalPages)
        )
      }
      disabled={
        currentPage === totalPages
      }
      className="pagination-btn"
    >
      Next
    </button>

  </div>

)}

      {/* HELP SECTION */}

    <div className="orders-help">

  <div className="help-left">

    <div className="help-icon">
      <FiHeadphones />
    </div>

    <div>

      <h3>
        Need help with your order?
      </h3>

      <p>
        Our support team is here to help.
      </p>

    </div>

  </div>

  <Link
    href="/contact-us"
    className="support-btn"
  >
    Contact Support
  </Link>

</div>

      {/* REVIEW MODAL */}

      {reviewOpen && (

        <div className="review-modal-overlay">

          <div className="review-modal">

            <h2>
              Write Review
            </h2>

            <select
              value={rating}
              onChange={(e) =>
                setRating(
                  Number(e.target.value)
                )
              }
            >
              <option value={5}>
                5 Stars
              </option>

              <option value={4}>
                4 Stars
              </option>

              <option value={3}>
                3 Stars
              </option>

              <option value={2}>
                2 Stars
              </option>

              <option value={1}>
                1 Star
              </option>

            </select>

            <textarea
              placeholder="Write your review"
              value={comment}
              onChange={(e) =>
                setComment(e.target.value)
              }
            />

            <div className="review-actions">

              <button
                onClick={submitReview}
              >
                Submit Review
              </button>

              <button
                onClick={() =>
                  setReviewOpen(false)
                }
              >
                Cancel
              </button>

            </div>

          </div>

        </div>
      )}
      {returnOpen && (

  <div className="review-modal-overlay">

    <div className="review-modal">

      <h2>
        Request Return / Exchange
      </h2>

      <select
        value={returnType}
        onChange={(e) =>
          setReturnType(e.target.value)
        }
      >
        <option value="return">
          Return
        </option>

        <option value="exchange">
          Exchange
        </option>
      </select>

      <select
        value={returnReason}
        onChange={(e) =>
          setReturnReason(e.target.value)
        }
      >
        <option value="">
          Select Reason
        </option>

        <option value="Size issue">
          Size issue
        </option>

        <option value="Damaged product">
          Damaged product
        </option>

        <option value="Wrong item">
          Wrong item
        </option>

      </select>

{returnType === "exchange" && (
  <>
    <input
      placeholder="New Size"
      value={exchangeSize}
      onChange={(e) =>
        setExchangeSize(
          e.target.value
        )
      }
    />

    <input
      placeholder="New Color"
      value={exchangeColor}
      onChange={(e) =>
        setExchangeColor(
          e.target.value
        )
      }
    />
  </>
)}

      <div className="review-actions">

        <button
          onClick={submitReturnRequest}
        >
          Submit
        </button>

        <button
          onClick={() =>
            setReturnOpen(false)
          }
        >
          Cancel
        </button>

      </div>

    </div>

  </div>
)}

    </section>
  );
}