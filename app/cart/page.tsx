import type { Metadata } from "next";
import CartPage from "./CartPage";

export const metadata: Metadata = {
  title: "Shopping Cart | Ethniq UK Premium Indian & Western Wear",
  description:
    "Review your selected Indian and western women's clothing from Ethniq UK. Securely checkout your sarees, lehengas, dresses and premium fashion collections online.",

  keywords: [
    "Ethniq UK",
    "women's clothing UK",
    "Indian wear UK",
    "western wear UK",
    "sarees UK",
    "designer lehengas UK",
    "ethnic wear UK",
    "women fashion UK",
    "premium women's wear",
    "Indian dresses UK",
    "bridal wear UK",
    "party wear dresses UK",
    "online clothing store UK",
  ],

  openGraph: {
    title: "Your Shopping Cart | Ethniq UK",
    description:
      "Complete your purchase from Ethniq UK. Shop premium Indian and western women's fashion with secure checkout.",
    type: "website",
    url: "https://your-domain.com/cart",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ethniq UK Premium Women's Wear",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Shopping Cart | Ethniq UK",
    description:
      "Checkout your favourite Indian and western women's fashion pieces from Ethniq UK.",
    images: ["/og-image.jpg"],
  },

  robots: {
    index: false,
    follow: true,
  },

  alternates: {
    canonical: "https://your-domain.com/cart",
  },
};


export default function Cart() {
  return <CartPage />;
}