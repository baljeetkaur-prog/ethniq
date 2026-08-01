import type { Metadata } from "next";
import ReturnsCancellation from "./ReturnsCancellation";


export const metadata: Metadata = {
  title: "Returns & Refund Policy | Ethniq",
  description:
    "Read Ethniq's returns and refund policy. Learn about return eligibility, cancellation rules, refund processing, and exchange guidelines.",

  keywords: [
    "Ethniq returns policy",
    "refund policy",
    "product return",
    "order cancellation",
    "exchange policy",
  ],

  openGraph: {
    title: "Returns & Refund Policy | Ethniq",
    description:
      "Know about Ethniq's return, refund, cancellation, and exchange process before placing your order.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Returns & Refund Policy | Ethniq",
    description:
      "Learn about Ethniq's returns, refunds, cancellations, and exchanges.",
  },
};


export default function Page() {
  return <ReturnsCancellation />;
}