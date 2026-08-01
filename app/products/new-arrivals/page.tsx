import type { Metadata } from "next";
import NewArrivalsPage from "./NewArrivalsPage";

export const metadata: Metadata = {
  title: "New Arrivals | Ethniq UK Premium Women's Fashion",

  description:
    "Discover the latest arrivals at Ethniq UK. Shop new Indian and western women's wear including elegant dresses, sarees, lehengas, co-ord sets and occasion outfits.",

  keywords: [
    "Ethniq UK new arrivals",
    "new women's clothing UK",
    "latest fashion trends UK",
    "new Indian wear UK",
    "new western wear UK",
    "women fashion UK",
    "designer dresses UK",
    "new sarees UK",
    "new lehengas UK",
    "occasion wear UK",
    "premium women's clothing UK",
    "online fashion store UK",
  ],

  openGraph: {
    title: "New Arrivals | Ethniq UK",
    description:
      "Explore the latest Indian and western women's fashion collections at Ethniq UK. Find new styles, elegant outfits and premium clothing.",
    type: "website",
    url: "https://your-domain.com/new-arrivals",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ethniq UK New Arrivals Collection",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "New Arrivals | Ethniq UK Women's Fashion",
    description:
      "Shop the newest Indian and western wear collections from Ethniq UK.",
    images: ["/og-image.jpg"],
  },

  alternates: {
    canonical: "https://your-domain.com/new-arrivals",
  },
};


export default function Page() {
  return <NewArrivalsPage />;
}