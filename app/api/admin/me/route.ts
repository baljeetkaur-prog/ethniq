import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET() {
  const cookieStore = await cookies(); // ✅ FIX HERE

  const token = cookieStore.get("admin_token")?.value;

  if (!token) {
    return NextResponse.json({ admin: null }, { status: 401 });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);

    return NextResponse.json({
      admin: decoded,
    });
  } catch {
    return NextResponse.json({ admin: null }, { status: 401 });
  }
}