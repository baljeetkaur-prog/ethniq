import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  // check env credentials
  if (
    email !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid credentials" },
      { status: 401 }
    );
  }

  // create token
  const token = jwt.sign(
    { role: "admin", email },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" }
  );

  // IMPORTANT: create response FIRST
  const response = NextResponse.json({ success: true });

  // IMPORTANT: set cookie on SAME response object
  response.cookies.set({
    name: "admin_token",
    value: token,
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}