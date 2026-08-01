import type { Metadata } from "next";

import AuthPage from "./AuthPage";


export const metadata: Metadata = {
  title: "Login or Create Account | Ethniq",
  description:
    "Login to your Ethniq account or create a new account to shop premium ethnic wear.",

  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};


export default function Page() {
  return <AuthPage />;
}