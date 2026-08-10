"use server";

import { redirect } from "next/navigation";
import { createSession, verifyCredentials } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

// Admin panelga kirish
export async function login(_prevState, formData) {
  const parsed = loginSchema.safeParse({
    username: formData.get("username") ?? "",
    password: formData.get("password") ?? "",
  });

  if (!parsed.success) {
    return { message: "Login va parolni to'liq kiriting" };
  }

  const { username, password } = parsed.data;

  const ok = await verifyCredentials(username, password);
  if (!ok) {
    // Qaysi maydon noto'g'ri ekanini aytmaymiz — xavfsizlik uchun
    return { message: "Login yoki parol noto'g'ri" };
  }

  await createSession(username);

  // Kirishdan oldin qaysi sahifaga bormoqchi bo'lgan bo'lsa — o'sha yerga.
  // Faqat ichki (/admin bilan boshlanadigan) manzilga ruxsat beramiz.
  const next = String(formData.get("next") || "");
  const target = next.startsWith("/admin") && !next.startsWith("/admin/login") ? next : "/admin";

  // redirect() maxsus xato "otadi" — shuning uchun try/catch dan tashqarida
  redirect(target);
}
