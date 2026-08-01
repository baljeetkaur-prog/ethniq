import dbConnect from "@/lib/db";
import Order from "@/models/Order";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET() {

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
  // FETCH ORDERS
  // =========================

  const orders = await Order.find()
    .sort({ createdAt: -1 });

  return Response.json({
    success: true,
    orders,
  });
}