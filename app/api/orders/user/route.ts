import dbConnect from "@/lib/db";
import Order from "@/models/Order";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {

  await dbConnect();

  const session =
    await getServerSession(authOptions);

  if (!session?.user?.id) {

    return Response.json(
      {
        success: false,
        message: "Unauthorized",
      },
      { status: 401 }
    );
  }

  const orders = await Order.find({
    user: session.user.id,
  }).sort({
    createdAt: -1,
  });

  return Response.json({
    success: true,
    orders,
  });
}