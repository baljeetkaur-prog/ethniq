import dbConnect from "@/lib/db";
import Order from "@/models/Order";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function PUT(
  req: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {

  await dbConnect();

  // =========================
  // VERIFY ADMIN
  // =========================

  const cookieStore = await cookies();

  const token =
    cookieStore.get("admin_token")?.value;

  if (!token) {
    return Response.json(
      { success: false },
      { status: 401 }
    );
  }

  try {

    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET!
    );

    if (decoded.role !== "admin") {
      return Response.json(
        { success: false },
        { status: 401 }
      );
    }

  } catch {

    return Response.json(
      { success: false },
      { status: 401 }
    );
  }

  // =========================
  // UPDATE STATUS
  // =========================

  const { id } = await context.params;

  const body = await req.json();

  const {
    orderStatus,
    paymentStatus,
  } = body;

  const order = await Order.findById(id);

  if (!order) {
    return Response.json(
      {
        success: false,
        message: "Order not found",
      },
      { status: 404 }
    );
  }

if (orderStatus) {

  const currentStatus = order.orderStatus;


  const allowedTransitions: Record<string, string[]> = {

    processing: [
      "shipped",
      "cancelled",
    ],

    shipped: [
      "delivered",
    ],

    delivered: [],

    cancelled: [],

  };


  if (
    !allowedTransitions[currentStatus].includes(orderStatus)
  ) {
    return Response.json(
      {
        success: false,
        message:
          `Cannot change order status from ${currentStatus} to ${orderStatus}`,
      },
      { status: 400 }
    );
  }


  order.orderStatus = orderStatus;


  if (orderStatus === "delivered") {
    order.deliveredAt = new Date();
  }
}

  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  await order.save();

  return Response.json({
    success: true,
    order,
  });
}