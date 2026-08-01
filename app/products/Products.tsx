"use client";

import { Suspense } from "react";
import ProductsContent from "./ProductsContent";

export default function Products(props: any) {
  return (
    <Suspense fallback={null}>
      <ProductsContent {...props} />
    </Suspense>
  );
}