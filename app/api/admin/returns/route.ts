import dbConnect from "@/lib/db";
import Order from "@/models/Order";

export async function GET() {
  try {
    await dbConnect();

    const returns = await Order.aggregate([
      { $unwind: "$items" },
      {
        $match: {
          "items.returnRequest.status": { $exists: true, $ne: null }
        }
      },
      {
        $project: {
          orderId: "$_id",
          orderNumber: { $substr: ["$_id", 0, 8] }, // short ID
          createdAt: "$createdAt",
          customerName: "$shippingAddress.fullName",
          customerPhone: "$shippingAddress.phone",
          totalAmount: "$totalAmount",
          item: "$items",
        }
      },
      { $sort: { "item.returnRequest.requestedAt": -1 } } // newest first
    ]);

    return Response.json({
      success: true,
      returns
    });

  } catch (error) {
    console.error("Error fetching returns:", error);
    return Response.json({
      success: false,
      message: "Failed to fetch return requests"
    }, { status: 500 });
  }
}