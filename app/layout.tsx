import "./globals.css";
import LayoutWrapper from "./components/LayoutWrapper";
import Providers from "./providers";
import { CartProvider } from "@/context/CartContext";
import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";

// Premium Fonts
import { Playfair_Display, Inter, Cormorant_Garamond } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  variable: "--font-playfair",
  display: "swap",
  preload: true,
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "Ethniq | Premium Indian & Western Women's Wear UK",

  description:
    "Shop Ethniq's premium women's fashion collection in the UK. Discover elegant Indian ethnic wear, sarees, lehengas, suits, and stylish western outfits crafted for every occasion.",

  keywords: [
    "Ethniq",
    "women's clothing UK",
    "women fashion UK",
    "Indian ethnic wear UK",
    "Indian clothing UK",
    "sarees UK",
    "designer sarees UK",
    "lehengas UK",
    "salwar suits UK",
    "Indian suits UK",
    "bridal wear UK",
    "party wear dresses UK",
    "western wear for women UK",
    "women's dresses UK",
    "premium women's fashion UK",
    "traditional Indian outfits",
    "modern women's clothing",
    "ethnic fashion UK",
    "luxury women's wear",
    "occasion wear UK",
  ],

  authors: [
    {
      name: "Ethniq",
    },
  ],

  creator: "Ethniq",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  alternates: {
    canonical: "https://your-domain.com",
  },

  openGraph: {
    title: "Ethniq | Premium Indian & Western Women's Wear UK",

    description:
      "Explore Ethniq's exclusive collection of Indian ethnic wear and contemporary western fashion for women in the UK. Shop elegant outfits for weddings, parties, and everyday style.",

    type: "website",

    url: "https://your-domain.com",

    siteName: "Ethniq",

    locale: "en_GB",

    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ethniq Premium Women's Fashion Collection",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Ethniq | Premium Indian & Western Women's Wear UK",

    description:
      "Shop elegant Indian ethnic wear and modern western outfits for women in the UK with Ethniq.",

    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen bg-white font-sans antialiased">
        <Providers>
          <CartProvider>
        <Toaster
  position="top-right"
  containerStyle={{
    top: 20,
    right: 20,
    zIndex: 999999,
  }}
  toastOptions={{
    duration: 3000,
    success: {
      iconTheme: {
        primary: "#15803d",
        secondary: "white",
      },
    },
    error: {
      iconTheme: {
        primary: "#b91c1c",
        secondary: "white",
      },
    },
  }}
/>

            <LayoutWrapper>
              {children}
            </LayoutWrapper>
          </CartProvider>
        </Providers>
      </body>
    </html>
  );
}