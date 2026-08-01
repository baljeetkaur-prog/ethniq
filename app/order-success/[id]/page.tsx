// app/order-success/page.tsx

import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Link from "next/link";
import Image from "next/image";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ClearGuestCart from "../ClearGuestCart";
import type { Metadata } from "next";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  return {
    title: "Order Confirmed | Ethniq UK",
    description:
      "Your order has been placed successfully. View your order summary and download your invoice.",

    robots: {
      index: false,
      follow: false,
    },

    alternates: {
      canonical: `https://your-domain.com/order-success/${id}`,
    },

    openGraph: {
      title: "Order Confirmed | Ethniq UK",
      description:
        "Thank you for shopping with Ethniq UK. Your order has been placed successfully.",
      url: `https://your-domain.com/order-success/${id}`,
      type: "website",
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: "Ethniq UK Order Confirmation",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: "Order Confirmed | Ethniq UK",
      description:
        "Your order has been placed successfully.",
      images: ["/og-image.jpg"],
    },
  };
}

import {
  FaCheck,
  FaRegFilePdf,
} from "react-icons/fa";

import "./OrderSuccess.css";

async function getOrderBySession(sessionId: string) {
  await dbConnect();

  for (let i = 0; i < 5; i++) {
    const order = await Order.findOne({
      "paymentDetails.stripeSessionId": sessionId,
    }).populate("user", "_id mobileNumber firstName lastName");


    if (order) {

      const session = await getServerSession(authOptions);

      if (order.user) {

        if (!session?.user?.id) return null;

        const orderUserId = order.user._id.toString();

        if (orderUserId !== session.user.id) {
          return null;
        }
      }

      return JSON.parse(JSON.stringify(order));
    }


    // wait 2 seconds
    await new Promise((resolve)=>setTimeout(resolve,2000));
  }


  return null;
}

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session_id = id;

  if (!session_id) {
    return (
      <div className="order-not-found">
        <h1>Invalid or missing payment session</h1>
      </div>
    );
  }

  const order = await getOrderBySession(session_id);

  if (!order) {
    return (
      <div className="order-not-found">
        <h1>Order not found or still processing</h1>
        <p>
          If you just completed payment, please wait a few seconds and refresh.
          Sometimes the confirmation takes a moment.
        </p>
      </div>
    );
  }

  const totalItems = order.items.reduce(
    (acc: number, item: any) => acc + (item.quantity || 1),
    0
  );

 return (
  <>
    <ClearGuestCart />

    <section className="success-page">
      <div className="success-top">
        <div className="success-icon">
          <FaCheck />
        </div>

        <h1>Order Placed Successfully</h1>

        <p className="success-subtext">
          Thank you for shopping with Riwaaz.
          <br />
          We&apos;ve received your order and it is currently being processed.
        </p>

        <div className="success-order-id">
          Order ID: #{order._id.slice(-8)}
        </div>
      </div>

      <div className="success-layout">
        {/* LEFT */}
        <div className="success-left">
          <div className="items-box">
            <div className="section-header">
              <div>
                <h2>Ordered Items</h2>
                <p>{totalItems} items purchased</p>
              </div>

              <a
                href={`/api/invoice/${order._id}`}
                className="invoice-btn"
              >
                <FaRegFilePdf />
                Download Invoice
              </a>
            </div>

            <div className="items-list">
              {order.items.map((item: any, index: number) => (
                <div key={index} className="item-card">
                  <div className="item-image">
                    <Image
                      src={item.variant?.image || "/placeholder.png"}
                      alt={item.name}
                      width={120}
                      height={140}
                    />
                  </div>

                  <div className="item-content">
                    <h3>{item.name}</h3>
                    <div className="variant-row">
                      {item.variant?.color && (
                        <span>Color: {item.variant.color}</span>
                      )}
                      {item.variant?.color && item.size && <span>/</span>}
                      {item.size && <span>Size: {item.size}</span>}
                    </div>
                    <div className="qty-row">
                      Qty: {item.quantity}
                      {item.originalPrice > item.price && (
                        <span className="discount-badge">
                          {Math.round(
                            ((item.originalPrice - item.price) /
                              item.originalPrice) *
                              100
                          )}
                          % OFF
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="item-price">
                    <div className="price-main">€{item.price}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-summary-bottom">
              <div className="price-breakdown">
                <div className="price-row">
                  <span>Item Total</span>
                  <span>
                    €
                    {order.items.reduce(
                      (sum: number, i: any) =>
                        sum + (i.originalPrice || i.price) * i.quantity,
                      0
                    )}
                  </span>
                </div>

                <div className="price-row">
                  <span>Your Savings</span>
                  <span className="green-text">
                    €
                    {order.items.reduce(
                      (sum: number, i: any) =>
                        sum +
                        ((i.originalPrice || i.price) - i.price) * i.quantity,
                      0
                    )}
                  </span>
                </div>

                <div className="price-row">
                  <span>Subtotal</span>
                  <span>€{order.totalAmount}</span>
                </div>

                {order.discountAmount > 0 && (
                  <div className="price-row">
                    <span>Promo Discount</span>
                    <span className="green-text">
                      -€{order.discountAmount}
                    </span>
                  </div>
                )}

                <div className="price-row">
                  <span>Shipping</span>
                  <span className="green-text">Free</span>
                </div>
              </div>

              <div className="item-divider"></div>

              <div className="total-row">
                <span>
                  <strong>Total Amount</strong>
                </span>
                <span>
                  <strong>€{order.paidAmount ?? order.totalAmount}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="success-right">
          <div className="summary-card">
            <h3>Delivery Address</h3>

            <div className="delivery-info">
              <p>
                <strong>{order.shippingAddress?.fullName}</strong>
              </p>
              <p>{order.shippingAddress?.address}</p>
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
                {order.shippingAddress?.pincode}
              </p>
              <div className="delivery-phone">
                Phone:{" "}
                {order.shippingAddress?.phone ||
                  order.guest?.phone ||
                  order.user?.mobileNumber ||
                  "Not available"}
              </div>
            </div>
          </div>

          <div className="action-buttons">
            {order.user && (
              <Link href="/account/orders" className="continue-btn">
                View Orders
              </Link>
            )}

            <Link href="/products" className="orders-btn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </section>
    </>
  
  );
}
