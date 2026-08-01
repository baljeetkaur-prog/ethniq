"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";


export default function OrderDetail({ order }: { order: any }) {
  const router = useRouter();

  // Return States
  const [returnOpen, setReturnOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [returnType, setReturnType] = useState("return");
  const [returnReason, setReturnReason] = useState("");
  const [exchangeSize, setExchangeSize] = useState("");
  const [exchangeColor, setExchangeColor] = useState("");
const [cancelLoading, setCancelLoading] = useState(false);
  // Review States
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // Open Review Modal
  const openReviewModal = (productId: string) => {
    setSelectedProduct(productId);
    setSelectedOrderId(order._id);
    setReviewOpen(true);
    setRating(5);
    setComment("");
  };

  // Submit Review
 const submitReview = async () => {
  if (!comment.trim()) {
    toast.error("Please write a review before submitting.");
    return;
  }

  try {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId: selectedProduct,
        orderId: selectedOrderId,
        rating,
        comment,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      toast.error(data.message || "Failed to submit review");
      return;
    }

    toast.success("Review submitted successfully!");

    setReviewOpen(false);
    router.refresh();

  } catch (err) {
    console.error(err);
    toast.error("Something went wrong");
  }
};

  // Open Return Modal
  const openReturnModal = (item: any) => {
    setSelectedItem({
      orderId: order._id,
      productId: item.productId,
      size: item.size,
      color: item.variant?.color,
    });
    setReturnOpen(true);
  };

  // Submit Return Request
const submitReturnRequest = async () => {
  try {
    const res = await fetch("/api/orders/return", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...selectedItem,
        type: returnType,
        reason: returnReason,
        exchangeSize,
        exchangeColor,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      toast.error(data.message || "Unable to submit request");
      return;
    }

    toast.success(data.message || "Request submitted successfully");

    setReturnOpen(false);
    setReturnReason("");
    setExchangeSize("");
    setExchangeColor("");
    setReturnType("return");
    setSelectedItem(null);

    router.refresh();

  } catch (err) {
    console.error(err);
    toast.error("Something went wrong");
  }
};
const cancelOrder = async () => {
  const confirmCancel = window.confirm(
    "Are you sure you want to cancel this order? A full refund will be processed."
  );

  if (!confirmCancel) return;

  try {
    setCancelLoading(true);

    const res = await fetch("/api/orders/cancel", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderId: order._id,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      toast.error(data.message || "Unable to cancel order");
      return;
    }

    toast.success(data.message || "Order cancelled successfully");

    router.refresh();

  } catch (err) {
    console.error(err);
    toast.error("Something went wrong.");

  } finally {
    setCancelLoading(false);
  }
};

  return (
    <>
      <div className="details-items-list">
 {order.orderStatus === "processing" && (
    <div className="cancel-order-bar">
      <button
        className="cancel-order-btn"
        onClick={cancelOrder}
        disabled={cancelLoading}
      >
        {cancelLoading ? "Cancelling..." : "Cancel Order"}
      </button>
    </div>
  )}
        {order.items.map((item: any, index: number) => (
          <div key={index} className="details-product-card">
            <div className="product-left">
              <div className="product-image">
                <Image
                  src={item.variant?.image || "/placeholder.png"}
                  alt={item.name}
                  width={140}
                  height={160}
                />
              </div>
              <div className="product-content">
                <h3>{item.name}</h3>
                <div className="product-variant">
                  {item.variant?.color && <span>Color: {item.variant.color}</span>}
                  {item.size && <span> / Size: {item.size}</span>}
                </div>
                <p className="product-qty">Qty: {item.quantity}</p>
                <div className="product-price">€{item.price}</div>
              </div>
            </div>

            <div className="product-actions">

             {order.orderStatus !== "cancelled" && (
  <button
  className="buy-again-btn"
  onClick={() => router.push(`/products/${item.slug}`)}
>
  Buy Again
</button>
)}

              {/* Write Review Button */}
              {order.orderStatus === "delivered" && !item.returnRequest?.status && (
                <button
                  className="review-btn"
                  onClick={() => openReviewModal(item.productId)}
                >
                  Write Review
                </button>
              )}

              {/* Return / Exchange Button */}
              {order.orderStatus === "delivered" && !item.returnRequest?.status && (
                <button
                  className="review-btn"
                  onClick={() => openReturnModal(item)}
                >
                  Return / Exchange
                </button>
              )}

              {/* Per Item Return Status Badge */}
              {item.returnRequest?.status && (
                <span 
                  className="return-status-badge"
                  style={{
                    background: 
                      item.returnRequest.status === "rejected" ? "#f8d7da" :
                      (item.returnRequest.status === "completed" || 
                       item.returnRequest.status === "refunded") ? "#d1fae5" : "#fff3cd",
                    color: 
                      item.returnRequest.status === "rejected" ? "#721c24" :
                      (item.returnRequest.status === "completed" || 
                       item.returnRequest.status === "refunded") ? "#065f46" : "#856404",
                    display: "inline-block",
                    textAlign: "center",
                    minWidth: "120px",
                    padding: "8px 12px",
                    marginTop: "8px"
                  }}
                >
                  {item.returnRequest.status.toUpperCase()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Review Modal */}
      {reviewOpen && (
        <div className="review-modal-overlay">
          <div className="review-modal">
            <h2>Write Review</h2>

            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5 Stars</option>
              <option value={4}>4 Stars</option>
              <option value={3}>3 Stars</option>
              <option value={2}>2 Stars</option>
              <option value={1}>1 Star</option>
            </select>

            <textarea
              placeholder="Write your review here..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={5}
            />

            <div className="review-actions">
              <button onClick={submitReview}>Submit Review</button>
              <button onClick={() => setReviewOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Return / Exchange Modal */}
      {returnOpen && (
        <div className="review-modal-overlay">
          <div className="review-modal">
            <h2>Request Return / Exchange</h2>

            <select
  className="return-field"
  value={returnType}
  onChange={(e) => setReturnType(e.target.value)}
>
              <option value="return">Return</option>
              <option value="exchange">Exchange</option>
            </select>

            {returnType === "return" && (
  <select
    className="return-field"
    value={returnReason}
    onChange={(e) => setReturnReason(e.target.value)}
  >
    <option value="">Select Reason</option>
    <option value="Size issue">Size issue</option>
    <option value="Damaged product">Damaged product</option>
    <option value="Wrong item">Wrong item</option>
  </select>
)}

{returnType === "exchange" && (
  <>
    <input
      className="return-field"
      placeholder="Enter New Size"
      value={exchangeSize}
      onChange={(e) => setExchangeSize(e.target.value)}
    />

    <input
      className="return-field"
      placeholder="Enter New Color"
      value={exchangeColor}
      onChange={(e) => setExchangeColor(e.target.value)}
    />
  </>
)}
            <div className="review-actions">
              <button onClick={submitReturnRequest}>Submit</button>
              <button onClick={() => setReturnOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}