"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/client-api";

// Chiqish tugmasi. Cookie'ni /api/auth/logout o'chiradi.
export default function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);

    await apiRequest("/auth/logout");

    // Cookie o'chdi — endi middleware bizni login sahifasiga qo'yib yuboradi
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout} disabled={pending} className="btn-secondary">
      {pending ? "Chiqilmoqda..." : "Chiqish"}
    </button>
  );
}
