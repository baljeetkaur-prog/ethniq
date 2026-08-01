"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type CartContextType = {
  cartCount: number;
  refreshCart: () => void;
};

const CartContext = createContext<CartContextType>({
  cartCount: 0,
  refreshCart: () => {},
});

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: session, status } = useSession();

  const [cartCount, setCartCount] = useState(0);

  // ---------------------------
  // Guest cart count
  // ---------------------------
  const getGuestCount = () => {
    if (typeof window === "undefined") return 0;

    const guestCart = JSON.parse(localStorage.getItem("cart") || "[]");

    return guestCart.reduce(
      (acc: number, item: any) => acc + (item.quantity || 1),
      0
    );
  };

  // ---------------------------
  // User cart count (DB)
  // ---------------------------
  const getUserCount = async () => {
    try {
      const res = await fetch("/api/cart", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!data.items) return 0;

      return data.items.reduce(
        (acc: number, item: any) => acc + (item.quantity || 1),
        0
      );
    } catch {
      return 0;
    }
  };

  // ---------------------------
  // MAIN LOGIC (FIXED)
  // ---------------------------
const calculateCount = async () => {
  if (session?.user) {
    const userCount = await getUserCount();
    setCartCount(userCount);
    return;
  }

  const guestCount = getGuestCount();
  setCartCount(guestCount);
};

  // ---------------------------
  // refresh trigger
  // ---------------------------
  const refreshCart = () => {
    calculateCount();
  };

  // ---------------------------
  // lifecycle sync
  // ---------------------------
  useEffect(() => {
    calculateCount();
  }, [session, status]);

  // ---------------------------
  // storage sync (guest cart updates)
  // ---------------------------
  useEffect(() => {
    const handler = () => {
      if (!session?.user) {
        calculateCount();
      }
    };

    window.addEventListener("storage", handler);

    return () => window.removeEventListener("storage", handler);
  }, [session]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);