import type { Metadata } from "next";
import FeaturedPage from "./FeaturedPage";

export const metadata: Metadata = {
  title: "Featured Collection | Ethniq UK Premium Women's Fashion",

  description:
    "Explore Ethniq UK's featured collection of premium Indian and western women's wear. Discover handpicked sarees, lehengas, dresses, co-ord sets and elegant outfits for every occasion.",

  keywords: [
    "Ethniq UK featured collection",
    "featured women's clothing UK",
    "premium fashion UK",
    "Indian wear UK",
    "western wear UK",
    "designer dresses UK",
    "designer sarees UK",
    "designer lehengas UK",
    "women's fashion UK",
    "occasion wear UK",
    "party wear dresses UK",
    "luxury women's clothing UK",
    "online fashion store UK",
  ],

  openGraph: {
    title: "Featured Collection | Ethniq UK",
    description:
      "Shop Ethniq UK's handpicked collection of premium Indian and western women's fashion. Find elegant outfits crafted for special occasions.",
    type: "website",
    url: "https://your-domain.com/featured",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ethniq UK Featured Women's Fashion Collection",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Featured Collection | Ethniq UK Women's Fashion",
    description:
      "Discover Ethniq UK's featured Indian and western wear collections including elegant dresses, sarees and lehengas.",
    images: ["/og-image.jpg"],
  },

  alternates: {
    canonical: "https://your-domain.com/featured",
  },
};


export default function Page() {
  return <FeaturedPage />;
}