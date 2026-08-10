"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/client-api";

export default function LoginForm({ next }) {
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage(null);
    setPending(true);

    const form = new FormData(event.currentTarget);

    const res = await apiRequest("/auth/login", {
      body: {
        username: String(form.get("username") || ""),
        password: String(form.get("password") || ""),
      },
    });

    if (!res.ok) {
      // Qaysi maydon noto'g'ri ekanini backend ham aytmaydi — xavfsizlik uchun
      setMessage(res.data?.message || "Login yoki parol noto'g'ri");
      setPending(false);
      return;
    }

    // Kirishdan oldin qaysi sahifaga bormoqchi bo'lgan bo'lsa — o'sha yerga.
    // Faqat ichki (/admin bilan boshlanadigan) manzilga ruxsat beramiz.
    const target =
      next && next.startsWith("/admin") && !next.startsWith("/admin/login") ? next : "/admin";

    router.replace(target);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {message && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {message}
        </div>
      )}

      <div>
        <label htmlFor="username" className="label">
          Login
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoFocus
          required
          className="field"
        />
      </div>

      <div>
        <label htmlFor="password" className="label">
          Parol
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
        />
      </div>

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Tekshirilmoqda..." : "Kirish"}
      </button>
    </form>
  );
}
