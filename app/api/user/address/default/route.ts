// PUT /api/user/address/default
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PUT(req: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return Response.json({ success: false }, { status: 401 });
  }

  const { index, addressId } = await req.json();

  const user = await User.findOne({ email: session.user.email });
  if (!user) {
    return Response.json({ success: false }, { status: 404 });
  }

  let targetIndex = -1;

  if (addressId) {
    targetIndex = user.addresses.findIndex(
      (addr: any) => addr._id.toString() === addressId
    );
  } else if (typeof index === "number") {
    targetIndex = index;
  }

  if (targetIndex < 0 || targetIndex >= user.addresses.length) {
    return Response.json({ success: false, message: "Address not found" }, { status: 400 });
  }

  // Set only one as default
  user.addresses = user.addresses.map((addr: any, i: number) => ({
    ...addr.toObject(),
    isDefault: i === targetIndex,
  }));

  await user.save();

  return Response.json({
    success: true,
    addresses: user.addresses,
  });
}