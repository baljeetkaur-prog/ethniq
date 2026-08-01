import type { Metadata } from "next";
import TermsAndConditions from "./TermsandConditions";


export const metadata: Metadata = {
  title: "Terms & Conditions | Ethniq",
  description:
    "Read Ethniq's terms and conditions to understand our policies, website usage rules, purchases, payments, orders, and customer responsibilities.",

  keywords: [
    "Ethniq terms and conditions",
    "terms of service",
    "website terms",
    "shopping terms",
    "online store policies",
  ],

  openGraph: {
    title: "Terms & Conditions | Ethniq",
    description:
      "Learn about Ethniq's terms of service, purchase policies, and guidelines for using our online store.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Terms & Conditions | Ethniq",
    description:
      "Understand Ethniq's website terms, purchase policies, and customer guidelines.",
  },
};


export default function Page() {
  return <TermsAndConditions />;
}