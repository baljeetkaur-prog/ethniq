import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("admin_token")?.value;
  const { pathname } = req.nextUrl;

  // always allow login page
  if (pathname.startsWith("/admin/login")) {
    return NextResponse.next();
  }

  // protect everything under /admin
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }

    try {
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

      if (decoded.role !== "admin") {
        throw new Error("Not admin");
      }

      return NextResponse.next();
    } catch {
      const res = NextResponse.redirect(new URL("/admin/login", req.url));

      // optional: clear bad token
      res.cookies.set("admin_token", "", { expires: new Date(0) });

      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};