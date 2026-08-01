import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import User from "@/models/User";

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();

    const session =
      await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const {
      firstName,
      lastName,
      mobileNumber,
    } = await req.json();

const updateData: any = {};

if (firstName !== undefined) updateData.firstName = firstName;
if (lastName !== undefined) updateData.lastName = lastName;
if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;

const updatedUser = await User.findOneAndUpdate(
  { email: session.user.email },
  { $set: updateData },
  { new: true }
);

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });

  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}