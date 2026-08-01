import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  await dbConnect();

  const { email, password } = await req.json();

  const exists = await User.findOne({ email });

if (exists) {

  // Existing Google account
  // Add password to same account
  if (
    exists.provider === "google" &&
    !exists.password
  ) {

    const hashedPassword =
      await bcrypt.hash(password, 10);

    exists.password = hashedPassword;

    // IMPORTANT
    exists.provider = "credentials";

    await exists.save();

    return NextResponse.json({
      success: true,
    });
  }

  return NextResponse.json(
    { error: "User already exists" },
    { status: 400 }
  );
}

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    email,
    password: hashedPassword,
    role: "user",
  });

  return NextResponse.json({ success: true });
}