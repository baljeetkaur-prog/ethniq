import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  variant?: {
    color?: string;
    image?: string;
  };
}

type CartItemType = CartItem;

export async function POST(req: NextRequest) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { guestItems }: { guestItems: CartItemType[] } = await req.json();

  if (!guestItems?.length) {
    const emptyCart = await Cart.findOne({ user: session.user.id });

    const totalCount =
      emptyCart?.items?.reduce(
        (acc: number, item: any) => acc + (item.quantity || 1),
        0
      ) || 0;

    return Response.json({
      success: true,
      message: "No guest items",
      totalCount,
    });
  }

  let userCart = await Cart.findOne({ user: session.user.id });

  if (!userCart) {
    userCart = await Cart.create({
      user: session.user.id,
      items: [],
    });
  }

  // 🔥 Unique key = product + size + color
  const getKey = (item: CartItemType) =>
    `${item.productId}-${item.size || ""}-${item.variant?.color || ""}`;

  // safer map build
  const existingMap = new Map<string, CartItemType>();

  userCart.items.forEach((item: any) => {
    existingMap.set(getKey(item), item);
  });

  // merge guest items
  for (const guestItem of guestItems) {
    if (!guestItem.productId) continue;

    const key = getKey(guestItem);

    if (existingMap.has(key)) {
      const existing = existingMap.get(key)!;

      existing.quantity =
        (existing.quantity || 0) + (guestItem.quantity || 1);
    } else {
      existingMap.set(key, {
        productId: guestItem.productId,
        name: guestItem.name,
        price: guestItem.price,
        quantity: guestItem.quantity || 1,
        size: guestItem.size,
        variant: guestItem.variant,
      });
    }
  }

  userCart.items = Array.from(existingMap.values());
  await userCart.save();

  // 🔥 IMPORTANT: return updated count for navbar sync
  const totalCount = userCart.items.reduce(
    (acc: number, item: any) => acc + (item.quantity || 1),
    0
  );

  return Response.json({
    success: true,
    message: "Cart merged successfully",
    totalCount,
  });
}