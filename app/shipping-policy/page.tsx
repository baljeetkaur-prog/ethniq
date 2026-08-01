import type { Metadata } from "next";
import ShippingPolicy from "./ShippingPolicy";


export const metadata: Metadata = {
  title: "Shipping & Delivery Policy | Ethniq",
  description:
    "Learn about Ethniq's shipping and delivery process, estimated delivery times, order tracking, and shipping guidelines.",

  keywords: [
    "Ethniq shipping policy",
    "delivery information",
    "order delivery",
    "shipping details",
  ],

  openGraph: {
    title: "Shipping & Delivery Policy | Ethniq",
    description:
      "Know more about Ethniq's shipping process, delivery timelines, and order tracking information.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Shipping & Delivery Policy | Ethniq",
    description:
      "Know more about Ethniq's shipping process and delivery timelines.",
  },
};


export default function Page() {
  return <ShippingPolicy />;
}