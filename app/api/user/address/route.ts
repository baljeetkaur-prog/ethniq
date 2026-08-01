import dbConnect from "@/lib/db";
import User from "@/models/User";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/* =========================
   GET ADDRESSES
========================= */

export async function GET() {

  await dbConnect();

  const session = await getServerSession(
    authOptions
  );

  if (!session?.user?.email) {
    return Response.json(
      { success: false },
      { status: 401 }
    );
  }

  const user = await User.findOne({
    email: session.user.email,
  });

  if (!user) {
    return Response.json(
      { success: false },
      { status: 404 }
    );
  }

  return Response.json({
    success: true,
    addresses: user.addresses || [],
  });

}

/* =========================
   SAVE ADDRESS
========================= */

export async function POST(req: Request) {

  await dbConnect();

  const session = await getServerSession(
    authOptions
  );

  if (!session?.user?.email) {
    return Response.json(
      { success: false },
      { status: 401 }
    );
  }

  const body = await req.json();

  const user = await User.findOne({
    email: session.user.email,
  });

  if (!user) {
    return Response.json(
      { success: false },
      { status: 404 }
    );
  }
const newAddress = {
  ...body,
  isDefault: user.addresses.length === 0,
};

user.addresses.push(newAddress);

  await user.save();

  return Response.json({
    success: true,
    addresses: user.addresses,
  });

}