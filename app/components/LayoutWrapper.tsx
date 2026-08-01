"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // ❌ routes where layout should be hidden
  const hideLayout =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/user/auth");

  return (
    <>
      {!hideLayout && <Navbar />}

      <main className="flex-1">{children}</main>

      {!hideLayout && <Footer />}
    </>
  );
}