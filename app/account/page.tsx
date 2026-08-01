import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

import AccountPage from "./AccountPage";


export const metadata: Metadata = {
  title: "My Account | Ethniq",
  description:
    "Manage your Ethniq account, view your orders, update your profile details, and access your shopping information.",

  robots: {
    index: false,
    follow: false,
  },
};


export default async function Page() {

  const session =
    await getServerSession(authOptions);

  if (!session) {
    redirect("/user/auth");
  }

  return (
    <AccountPage session={session} />
  );
}