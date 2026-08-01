import type { Metadata } from "next";
import ContactPage from "./ContactPage";


export const metadata: Metadata = {
  title: "Contact Us | Get in Touch with Ethniq",
  description:
    "Contact Ethniq for product queries, order support, shipping assistance, returns, and other customer service-related questions.",

  keywords: [
    "Ethniq contact us",
    "customer support",
    "contact Ethniq",
    "order help",
    "shopping support",
  ],

  openGraph: {
    title: "Contact Us | Get in Touch with Ethniq",
    description:
      "Reach out to Ethniq for assistance with orders, products, delivery, and customer support.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Contact Us | Get in Touch with Ethniq",
    description:
      "Get in touch with Ethniq for customer support and order-related queries.",
  },
};


export default function Page() {
  return <ContactPage />;
}