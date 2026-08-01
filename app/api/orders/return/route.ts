import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Product from "@/models/Product";

export async function POST(req: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return Response.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { orderId, productId, size, color, type, reason, exchangeSize, exchangeColor } = body;

    const order = await Order.findOne({
      _id: orderId,
      user: session.user.id,
    });

    if (!order) {
      return Response.json({ success: false, message: "Order not found" }, { status: 404 });
    }

    if (order.orderStatus !== "delivered") {
      return Response.json({ success: false, message: "Only delivered orders can be returned" }, { status: 400 });
    }
    if (!order.deliveredAt) {
  return Response.json(
    { success: false, message: "Delivery date not recorded" },
    { status: 400 }
  );
}

  const days =
  (Date.now() -
    new Date(order.deliveredAt).getTime()) /
  (1000 * 60 * 60 * 24);
    if (days > 7) {
      return Response.json({ success: false, message: "Return window expired" }, { status: 400 });
    }

    // Find item INDEX instead of object
    const itemIndex = order.items.findIndex((i: any) => 
      i.productId.toString() === productId &&
      i.size === size &&
      i.variant?.color === color
    );

    if (itemIndex === -1) {
      return Response.json({ success: false, message: "Item not found" }, { status: 404 });
    }

    const item = order.items[itemIndex];
    // Calculate item refund amount after promo discount
      // Prevent duplicate request
 if (
  item.returnRequest &&
  ["requested", "approved", "pickup_scheduled"].includes(
    item.returnRequest.status
  )
) {
  return Response.json(
    { success: false, message: "Return already requested" },
    { status: 400 }
  );
}

const itemTotalBeforeDiscount =
  order.items.reduce(
    (sum: number, i: any) =>
      sum + (i.price * i.quantity),
    0
  );


const discountRatio =
  order.discountAmount && itemTotalBeforeDiscount
    ? order.discountAmount / itemTotalBeforeDiscount
    : 0;


const itemRefundAmount =
  item.price * item.quantity -
  (
    item.price *
    item.quantity *
    discountRatio
  );
if (type === "exchange") {

  const finalSize =
    exchangeSize || size;

  const finalColor =
    exchangeColor || color;

  if (
    finalSize === size &&
    finalColor === color
  ) {
    return Response.json({
      success: false,
      message: "Choose different size or color",
    });
  }

  const product = await Product.findById(productId);

  if (!product) {
    return Response.json({
      success: false,
      message: "Product not found",
    });
  }

  const variant = product.variants.find(
    (v: any) => v.color === finalColor
  );

  if (!variant) {
    return Response.json({
      success: false,
      message: "Color unavailable",
    });
  }

  const sizeStock = variant.sizes.find(
    (s: any) => s.size === finalSize
  );

  if (!sizeStock || sizeStock.stock < 1) {
    return Response.json({
      success: false,
      message: "Selected size out of stock",
    });
  }
}

  

order.items[itemIndex].returnRequest = {
  type,
  reason,
  status: "requested",
  requestedAt: new Date(),

  refundAmount: Number(
    itemRefundAmount.toFixed(2)
  ),

  refundStatus: "pending",

  exchangeSize: exchangeSize || size,
  exchangeColor: exchangeColor || color,
};

    // Important: Tell Mongoose that the items array has been modified
    order.markModified("items");

    await order.save();

    return Response.json({
      success: true,
      message: "Return request submitted successfully",
    });

  } catch (error) {
    console.error("Return Request Error:", error);
    return Response.json({ success: false, message: "Server error" }, { status: 500 });
  }
}