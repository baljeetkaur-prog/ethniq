import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

import OrdersPage from "./OrdersPage";


export const metadata: Metadata = {
  title: "My Orders | Ethniq",
  description:
    "View and manage your Ethniq orders, track deliveries, check order details, and request returns or exchanges.",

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

  return <OrdersPage />;
}