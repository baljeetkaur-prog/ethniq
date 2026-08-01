import type { Metadata } from "next";
import AboutPage from "./AboutPage";


export const metadata: Metadata = {
  title: "About Us | Ethniq - Fashion That Defines You",
  description:
    "Learn more about Ethniq, our story, our vision, and our commitment to bringing stylish, high-quality fashion for modern lifestyles.",

  keywords: [
    "Ethniq about us",
    "about Ethniq",
    "fashion brand",
    "online fashion store",
    "women fashion",
  ],

  openGraph: {
    title: "About Us | Ethniq - Fashion That Defines You",
    description:
      "Discover Ethniq's journey, values, and passion for creating stylish fashion collections.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "About Us | Ethniq - Fashion That Defines You",
    description:
      "Learn about Ethniq's story, vision, and fashion journey.",
  },
};


export default function Page() {
  return <AboutPage />;
}