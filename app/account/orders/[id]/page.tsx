import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import "./OrderDetails.css"; 
import type { Metadata } from "next";

import {
  FaMapMarkerAlt,
  FaCreditCard,
} from "react-icons/fa";

import OrderDetail from "./OrderDetail";

async function getOrder(id: string) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  const order = await Order.findById(id)
    .populate("user", "mobileNumber firstName lastName");

  if (!order) return null;

if (!session?.user?.id) return null;

if (!order.user) return null;

const orderUserId = order.user._id
  ? order.user._id.toString()
  : order.user.toString();

if (orderUserId !== session.user.id) {
  return null;
}

  return JSON.parse(JSON.stringify(order));
}
export const metadata: Metadata = {
  title: "Order Details | Ethniq",
  description:
    "View your order details, payment summary, delivery information, invoice, and order status.",

  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    return (
      <div className="order-not-found">
        <h1>Order not found</h1>
      </div>
    );
  }

  return (
    <section className="order-details-page">
      {/* TOP HEADER */}
      <Link href="/account/orders" className="back-orders-link">
        ← Back to Orders
      </Link>

      <div className="order-header-card">
        <div className="header-left">
          <h1>Order #{order._id.slice(-8)}</h1>
          <p>Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
        </div>

        <div className="header-right">
          <div className={`status-badge ${order.orderStatus}`}>
            {order.orderStatus}
          </div>
          <div className="amount-box">
  <h2>€{order.paidAmount ?? order.totalAmount}</h2>
  <span>Paid Amount</span>
</div>
        </div>
      </div>

      {/* Client Component with Return Logic */}
      <OrderDetail order={order} />

      {/* BOTTOM GRID */}
      <div className="bottom-grid">
        {/* ADDRESS */}
        <div className="details-card">
          <div className="small-heading">
            <FaMapMarkerAlt />
            <h3>Delivery Address</h3>
          </div>
          <div className="address-content">
            <p><strong>{order.shippingAddress?.fullName}</strong></p>
            <p>{order.shippingAddress?.address}</p>
            <p>{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
            <p>{order.shippingAddress?.pincode}</p>
            <p>{order.shippingAddress?.phone}</p>
          </div>
        </div>

        {/* PAYMENT */}
        <div className="details-card">
          <div className="small-heading">
            <FaCreditCard />
            <h3>Payment Summary</h3>
          </div>
          <div className="payment-summary">

  <div className="summary-row">
    <span>Item Total</span>
    <span>
      €
      {order.items.reduce(
        (sum: number, i: any) =>
          sum + ((i.originalPrice || i.price) * i.quantity),
        0
      )}
    </span>
  </div>

  <div className="summary-row">
    <span>Product Discount</span>
    <span className="green-text">
      -€
      {order.items.reduce(
        (sum: number, i: any) =>
          sum +
          (((i.originalPrice || i.price) - i.price) * i.quantity),
        0
      )}
    </span>
  </div>

  {order.discountAmount > 0 && (
    <div className="summary-row">
      <span>Promo Discount</span>
      <span className="green-text">
        -€{order.discountAmount}
      </span>
    </div>
  )}

  <div className="summary-row">
    <span>Shipping</span>
    <span className="green-text">Free</span>
  </div>

  <div className="summary-row total">
    <span>Paid Amount</span>
    <span>€{order.paidAmount ?? order.totalAmount}</span>
  </div>

</div>
        </div>
      </div>

      {/* SUPPORT SECTION */}
      <div className="order-support-section">
        <div className="support-content">
          <h3>Need help with your order?</h3>
          <p>Download your invoice, track your shipment, or get in touch with our support team.</p>
        </div>
        <div className="support-actions">
        <a
  href={`/api/invoice/${order._id}`}
  className="invoice-action-btn"
  target="_blank"
  rel="noopener noreferrer"
>
  Download Invoice
</a>
          <Link href="/contact-us" className="support-action-btn">Contact Support</Link>
        </div>
      </div>
    </section>
  );
}