import type { Metadata } from "next";
import FAQs from "./FAQs";


export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs) | Ethniq",
  description:
    "Find answers to common questions about Ethniq products, orders, payments, shipping, returns, refunds, and shopping experience.",

  keywords: [
    "Ethniq FAQs",
    "frequently asked questions",
    "shopping help",
    "order questions",
    "shipping questions",
    "return questions",
  ],

  openGraph: {
    title: "Frequently Asked Questions (FAQs) | Ethniq",
    description:
      "Get answers to common questions about Ethniq orders, payments, delivery, returns, and products.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Frequently Asked Questions (FAQs) | Ethniq",
    description:
      "Find answers about Ethniq shopping, orders, delivery, payments, and returns.",
  },
};


export default function Page() {
  return <FAQs />;
}