import type { Metadata } from "next";
import SalePage from "./SalePage";

export const metadata: Metadata = {
  title: "Sale | Ethniq UK Women's Indian & Western Wear Offers",

  description:
    "Shop exclusive sale offers at Ethniq UK. Discover discounted Indian and western women's wear including sarees, lehengas, dresses, co-ord sets and occasion outfits at special prices.",

  keywords: [
    "Ethniq UK sale",
    "women clothing sale UK",
    "fashion sale UK",
    "Indian wear sale UK",
    "western wear sale UK",
    "discounted dresses UK",
    "sale sarees UK",
    "sale lehengas UK",
    "women fashion offers UK",
    "designer wear sale UK",
    "occasion wear sale UK",
    "online clothing sale UK",
    "premium fashion deals UK",
  ],

  openGraph: {
    title: "Sale | Ethniq UK Premium Women's Fashion Offers",
    description:
      "Save on premium Indian and western women's fashion at Ethniq UK. Explore discounted dresses, sarees, lehengas and more.",
    type: "website",
    url: "https://your-domain.com/sale",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ethniq UK Sale Collection",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Sale | Ethniq UK Women's Fashion Deals",
    description:
      "Shop special offers on Indian and western women's wear from Ethniq UK.",
    images: ["/og-image.jpg"],
  },

  alternates: {
    canonical: "https://your-domain.com/sale",
  },
};


export default function Page() {
  return <SalePage />;
}