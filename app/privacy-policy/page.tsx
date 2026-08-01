import type { Metadata } from "next";
import PrivacyPolicy from "./PrivacyPolicy";


export const metadata: Metadata = {
  title: "Privacy Policy | Ethniq",
  description:
    "Read Ethniq's privacy policy to understand how we collect, use, protect, and manage your personal information while shopping with us.",

  keywords: [
    "Ethniq privacy policy",
    "privacy policy",
    "data protection",
    "customer information",
    "online shopping privacy",
  ],

  openGraph: {
    title: "Privacy Policy | Ethniq",
    description:
      "Learn how Ethniq protects your personal information and handles customer data while providing a secure shopping experience.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Ethniq",
    description:
      "Understand Ethniq's privacy practices and how we protect your personal information.",
  },
};


export default function Page() {
  return <PrivacyPolicy />;
}