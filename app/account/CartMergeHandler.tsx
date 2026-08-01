"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";

export default function CartMergeHandler() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshCart } = useCart(); // 🔥 ADD THIS

  useEffect(() => {
    if (status !== "authenticated") return;

    const guestCartStr = localStorage.getItem("cart");
    if (!guestCartStr || guestCartStr === "[]") {
      if (searchParams.get("merge") === "true") {
        router.replace("/account");
      }
      return;
    }

    const mergeCart = async () => {
      try {
        const guestCart = JSON.parse(guestCartStr);

        const res = await fetch("/api/cart/merge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guestItems: guestCart }),
        });

        if (res.ok) {
          localStorage.removeItem("cart");

          // 🔥 CRITICAL FIX (THIS WAS MISSING)
          refreshCart();
        } else {
          console.error("Merge API failed");
        }
      } catch (err) {
        console.error("Cart merge failed:", err);
      } finally {
        router.replace("/account");
      }
    };

    mergeCart();
  }, [status, router, searchParams]);

  return null;
}