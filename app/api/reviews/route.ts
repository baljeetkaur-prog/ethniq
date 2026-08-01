import dbConnect from "@/lib/db";

import Review from "@/models/Review";
import Order from "@/models/Order";
import Product from "@/models/Product";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {

  await dbConnect();

  try {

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

    const body = await req.json();

    const {
      productId,
      orderId,
      rating,
      comment,
    } = body;

    // =====================
    // VERIFY PURCHASE
    // =====================

    const order = await Order.findOne({
      _id: orderId,
      user: session.user.id,
      orderStatus: "delivered",
      "items.productId": productId,
    });

    if (!order) {
      return Response.json(
        {
          success: false,
          message:
            "You can review only delivered products",
        },
        { status: 400 }
      );
    }

    // =====================
    // PREVENT DUPLICATE REVIEW
    // =====================

    const existingReview =
      await Review.findOne({
        user: session.user.id,
        product: productId,
        order: orderId,
      });

    if (existingReview) {
      return Response.json(
        {
          success: false,
          message:
            "Review already submitted",
        },
        { status: 400 }
      );
    }

    // =====================
    // CREATE REVIEW
    // =====================

    await Review.create({
      user: session.user.id,
      product: productId,
      order: orderId,
      rating,
      comment,
    });

    // =====================
    // UPDATE PRODUCT RATING
    // =====================

    const reviews =
      await Review.find({
        product: productId,
      });

    const total =
      reviews.reduce(
        (acc, item) =>
          acc + item.rating,
        0
      );

    const average =
      reviews.length > 0
        ? total / reviews.length
        : 0;

    await Product.findByIdAndUpdate(
      productId,
      {
        averageRating:
          average.toFixed(1),

        reviewCount:
          reviews.length,
      }
    );

    return Response.json({
      success: true,
    });

  } catch (error: any) {

    console.error(error);

    return Response.json(
      {
        success: false,
        message:
          "Failed to submit review",
      },
      { status: 500 }
    );
  }
}
export async function GET(req: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);

    const productId = searchParams.get("productId");

    if (!productId) {
      return Response.json(
        {
          success: false,
          message: "Product id is required",
        },
        { status: 400 }
      );
    }

    const reviews = await Review.find({
      product: productId,
    })
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 });

    return Response.json({
      success: true,
      reviews,
    });

  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch reviews",
      },
      { status: 500 }
    );
  }
}