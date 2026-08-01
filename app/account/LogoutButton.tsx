"use client";

import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ redirect: false });

    router.push("/");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
    >
      Logout
    </button>
  );
}