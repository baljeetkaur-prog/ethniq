import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import PromoCode from "@/models/PromoCode";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {

  await dbConnect();

  try {

    const body = await req.json();

const {
  guest,
  items,
  shippingAddress,
  promoCode,
} = body;
    // =========================
    // VALIDATION
    // =========================

    if (!items || items.length === 0) {
      return Response.json(
        {
          success: false,
          message: "Cart is empty",
        },
        { status: 400 }
      );
    }

    const session =
      await getServerSession(authOptions);

    const userId =
      session?.user?.id || null;

    // =========================
    // GUEST VALIDATION
    // =========================

    if (
      !userId &&
      (!guest?.name || !guest?.phone)
    ) {
      return Response.json(
        {
          success: false,
          message: "Guest details required",
        },
        { status: 400 }
      );
    }

    // =========================
    // BUILD SECURE ORDER ITEMS
    // =========================

    let totalAmount = 0;

    const orderItems = [];

    for (const item of items) {

      // fetch real product
      const product =
        await Product.findById(
          item.productId
        );

      // product deleted
      if (!product) {
        return Response.json(
          {
            success: false,
            message: "Product not found",
          },
          { status: 404 }
        );
      }

 // safe quantity
const quantity =
  Math.max(
    1,
    Math.min(item.quantity || 1, 10)
  );

// =========================
// FIND VARIANT
// =========================

const variant = product.variants.find(
  (v: any) =>
    v.color === item.variant?.color
);

if (!variant) {
  return Response.json(
    {
      success: false,
      message: "Variant not found",
    },
    { status: 400 }
  );
}

// =========================
// FIND SIZE
// =========================

const sizeObj = variant.sizes.find(
  (s: any) =>
    s.size === item.size
);

if (!sizeObj) {
  return Response.json(
    {
      success: false,
      message: "Size not found",
    },
    { status: 400 }
  );
}

// =========================
// CHECK STOCK
// =========================

if (sizeObj.stock < quantity) {
  return Response.json(
    {
      success: false,
      message: `Only ${sizeObj.stock} left in stock`,
    },
    { status: 400 }
  );
}

// =========================
// SUBTRACT STOCK
// =========================

// sizeObj.stock -= quantity;

// product.totalStock -= quantity;

// await product.save();

// =========================
// PRICE
// =========================

const price =
  product.discountedPrice ||
  product.originalPrice;

// calculate total securely
totalAmount +=
  price * quantity;

// create secure item snapshot
orderItems.push({
  productId: product._id,
   slug: product.slug,

  name: product.name,

  price,

  originalPrice:
    product.originalPrice,

  quantity,

  size: item.size,

  variant: {
    color:
      item.variant?.color || null,

    image:
      product.primaryImage?.url ||
      null,
  },
});
    }
    // =========================
// APPLY PROMO CODE
// =========================

let finalAmount = totalAmount;
let discountAmount = 0;
let appliedPromoCode = null;


if (promoCode) {

  const promo = await PromoCode.findOne({
    code: promoCode.toUpperCase().trim(),
  });


  if (promo && promo.active) {

    const now = new Date();

    const isStarted =
      !promo.startDate ||
      now >= promo.startDate;

    const isNotExpired =
      !promo.expiryDate ||
      now <= promo.expiryDate;

    const hasUsage =
      promo.usedCount < promo.usageLimit;


    if (
      isStarted &&
      isNotExpired &&
      hasUsage &&
      totalAmount >= promo.minimumOrderAmount
    ) {


      let discount = 0;


      if (
        promo.discountType === "percentage"
      ) {

        discount =
          (totalAmount *
          promo.discountValue) / 100;


        if (
          promo.maximumDiscount &&
          discount >
          promo.maximumDiscount
        ) {

          discount =
            promo.maximumDiscount;

        }


      } else {

        discount =
          promo.discountValue;

      }


      discountAmount = discount;

      finalAmount =
        totalAmount - discount;

      appliedPromoCode =
        promo.code;

    }

  }

}
const paidAmount =
  finalAmount;

    // =========================
    // CREATE ORDER
    // =========================

    const order = await Order.create({

  user: userId,

  guest: userId
    ? undefined
    : guest,

  items: orderItems,

  totalAmount,

 promoCode: appliedPromoCode,

  discountAmount: discountAmount || 0,

  paidAmount,

  shippingAddress,

  paymentStatus: "pending",

  paymentDetails: {},

  orderStatus: "processing",
});

    return Response.json({
      success: true,
      order,
    });

  } catch (error: any) {

    console.error(
      "Order creation error:",
      error
    );

    return Response.json(
      {
        success: false,
        message:
          error.message ||
          "Failed to create order",
      },
      { status: 500 }
    );
  }
}