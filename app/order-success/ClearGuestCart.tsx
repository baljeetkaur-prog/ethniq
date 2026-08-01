"use client";

import { useEffect } from "react";

export default function ClearGuestCart() {

  useEffect(() => {
    localStorage.removeItem("cart");
  }, []);

  return null;
}