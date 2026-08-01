import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-06-24.dahlia",
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ orderId: string }> }   // ← Updated
) {
  try {
    await dbConnect();

    const { orderId } = await params;                    // ← Important: Await params
    const { itemIndex, status, adminNote } = await req.json();

    const order = await Order.findById(orderId);
    if (!order) {
      return Response.json({ success: false, message: "Order not found" }, { status: 404 });
    }

    const item = order.items[itemIndex];
    if (!item?.returnRequest) {
      return Response.json({ success: false, message: "Return request not found" }, { status: 400 });
    }

    // Update return request
    item.returnRequest.status = status;
    if (
  status === "approved" &&
  item.returnRequest.type === "exchange"
) {

  const product = await Product.findById(
    item.productId
  );

  if (product) {

    const exchangeVariant = product.variants.find(
      (v: any) =>
        v.color ===
        item.returnRequest.exchangeColor
    );

    const exchangeSize =
      exchangeVariant?.sizes.find(
        (s: any) =>
          s.size ===
          item.returnRequest.exchangeSize
      );

   if (
 !exchangeSize ||
 exchangeSize.stock < item.quantity
) {
      return Response.json({
        success: false,
        message:
          "Exchange item out of stock",
      });
    }
  }
}
 if (status === "received") {

  const product = await Product.findById(
    item.productId
  );

  if (product) {

    // Restore returned old item stock
    const variant = product.variants.find(
      (v: any) =>
        v.color === item.variant?.color
    );

    const size = variant?.sizes.find(
      (s: any) =>
        s.size === item.size
    );

    if (size) {
      size.stock += item.quantity;
    }

    product.totalStock += item.quantity;


    // Deduct exchange item stock
    if (
      item.returnRequest.type === "exchange"
    ) {

      const exchangeVariant =
        product.variants.find(
          (v: any) =>
            v.color ===
            item.returnRequest.exchangeColor
        );


      const exchangeSize =
        exchangeVariant?.sizes.find(
          (s: any) =>
            s.size ===
            item.returnRequest.exchangeSize
        );


      if (
        !exchangeSize ||
        exchangeSize.stock < item.quantity
      ) {
        return Response.json(
          {
            success:false,
            message:"Exchange stock unavailable",
          },
          {status:400}
        );
      }


      exchangeSize.stock -= item.quantity;

      product.totalStock -= item.quantity;

    }


    await product.save();
  }
}
// Refund only for return requests
if (
  status === "refunded" &&
  item.returnRequest.type === "return"
) {
  // Only paid orders can be refunded
if (order.paymentStatus !== "paid") {
  return Response.json(
    {
      success: false,
      message: "Only paid orders can be refunded",
    },
    { status: 400 }
  );
}

// Prevent refunding an already refunded order
if (order.paymentStatus === "refunded") {
  return Response.json(
    {
      success: false,
      message: "This order has already been refunded",
    },
    { status: 400 }
  );
}

  // Prevent duplicate refunds
 // Prevent duplicate refund for this item
if (item.returnRequest.refundStatus === "processed") {
  return Response.json(
    {
      success: false,
      message: "This item has already been refunded",
    },
    { status: 400 }
  );
}

// Ensure this was a Stripe payment
if (!order.paymentDetails?.stripePaymentIntentId) {
  return Response.json(
    {
      success: false,
      message: "Stripe Payment Intent not found",
    },
    { status: 400 }
  );
}

// Calculate refund amount for this item
const refundAmount = item.returnRequest.refundAmount ?? 0;

if (refundAmount <= 0) {
  return Response.json(
    {
      success: false,
      message: "Invalid refund amount",
    },
    { status: 400 }
  );
}
// Check already refunded amount from this order
const alreadyRefunded = order.items.reduce(
  (total: number, orderItem: any) => {

    if (
      orderItem.returnRequest?.refundStatus === "processed"
    ) {
      return (
        total +
        (orderItem.returnRequest.refundAmount || 0)
      );
    }

    return total;
  },
  0
);


// Calculate remaining refundable amount
const remainingRefundable =
  order.paidAmount - alreadyRefunded;


// Stop if refund exceeds payment
if (refundAmount > remainingRefundable) {
  return Response.json(
    {
      success: false,
      message: `Maximum refundable amount remaining is €${remainingRefundable}`,
    },
    { status: 400 }
  );
}

// Create Stripe refund
try {
  
  const refund = await stripe.refunds.create({
    payment_intent: order.paymentDetails.stripePaymentIntentId,
    amount: Math.round(refundAmount * 100),
  });

  item.returnRequest.stripeRefundId = refund.id;
  item.returnRequest.refundAmount = refundAmount;
  item.returnRequest.refundStatus = "processed";
  item.returnRequest.refundedAt = new Date();

} catch (error) {

  item.returnRequest.refundStatus = "failed";

  await order.save();

  throw error;
}
}
    if (adminNote) item.returnRequest.adminNote = adminNote;

 if (
  status === "approved" ||
  status === "received" ||
  status === "refunded"
) {
  item.returnRequest.processedAt = new Date();
}

    await order.save();

    return Response.json({
      success: true,
      message: `Return status updated to ${status}`,
      returnRequest: item.returnRequest
    });

  } catch (error) {
    console.error(error);
    return Response.json({
      success: false,
      message: "Server error"
    }, { status: 500 });
  }
}