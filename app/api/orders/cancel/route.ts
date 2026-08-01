import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-06-24.dahlia",
});

export async function POST(req: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { orderId } = await req.json();

    if (!orderId) {
      return Response.json(
        { success: false, message: "Order ID is required" },
        { status: 400 }
      );
    }

    const order = await Order.findOne({
      _id: orderId,
      user: session.user.id,
    });

    if (!order) {
      return Response.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    if (order.orderStatus === "cancelled") {
      return Response.json(
        { success: false, message: "Order already cancelled" },
        { status: 400 }
      );
    }

    // Allow cancellation only before shipment
    if (order.orderStatus !== "processing") {
      return Response.json(
        { success: false, message: "Only processing orders can be cancelled" },
        { status: 400 }
      );
    }

    // ==========================
    // REFUND VIA STRIPE
    // ==========================
    if (order.paymentStatus === "paid") {
      if (!order.paymentDetails?.stripePaymentIntentId) {
        return Response.json(
          { success: false, message: "Stripe PaymentIntent not found" },
          { status: 400 }
        );
      }

      const refundAmount = order.paidAmount;

      if (!refundAmount || refundAmount <= 0) {
        return Response.json(
          { success: false, message: "Invalid refund amount" },
          { status: 400 }
        );
      }

      try {
        const refund = await stripe.refunds.create({
          payment_intent: order.paymentDetails.stripePaymentIntentId,
          amount: Math.round(refundAmount * 100),
        });

        order.paymentStatus = "refunded";
        order.paymentDetails.stripeCancelRefundId = refund.id;
        order.paymentDetails.cancelRefundStatus = "processed";
        order.paymentDetails.cancelRefundedAt = new Date();
      } catch (err: any) {
        console.error("Stripe refund failed:", err);
        return Response.json(
          { success: false, message: "Refund failed. Please try again later." },
          { status: 500 }
        );
      }
    }

    // ==========================
    // RESTORE INVENTORY
    // ==========================
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      const variant = product.variants.find(
        (v: any) => v.color === item.variant?.color
      );
      if (!variant) continue;

      const size = variant.sizes.find((s: any) => s.size === item.size);
      if (!size) continue;

      size.stock += item.quantity;
      product.totalStock += item.quantity;
      await product.save();
    }

    // ==========================
    // UPDATE ORDER
    // ==========================
    order.orderStatus = "cancelled";
    await order.save();

    return Response.json({
      success: true,
      message: "Order cancelled successfully",
    });
  } catch (error: any) {
    console.error("Cancel Order Error:", error);

    return Response.json(
      {
        success: false,
        message: error.message || "Server Error",
      },
      { status: 500 }
    );
  }
}