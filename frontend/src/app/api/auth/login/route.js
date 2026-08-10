// Kirish: backend token beradi, biz uni httpOnly cookie'ga solamiz.
//
// Token brauzerdagi JavaScript'ga hech qachon ko'rinmaydi — XSS bo'lgan
// taqdirda ham uni o'g'irlab bo'lmaydi.

import { NextResponse } from "next/server";
import { backendFetch, SESSION_COOKIE } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "So'rov formati noto'g'ri" }, { status: 400 });
  }

  let res;
  try {
    res = await backendFetch("/api/auth/login", {
      method: "POST",
      body: { username: body?.username ?? "", password: body?.password ?? "" },
      forwardHeaders: request.headers,
    });
  } catch (err) {
    console.error("[auth] backend javob bermadi:", err?.message || err);
    return NextResponse.json(
      { ok: false, message: "Server bilan aloqa yo'q. Birozdan keyin urinib ko'ring." },
      { status: 502 }
    );
  }

  if (!res.ok || !res.data?.token) {
    return NextResponse.json(
      { ok: false, message: res.data?.message || "Login yoki parol noto'g'ri" },
      { status: res.status || 401 }
    );
  }

  // Tokenni javobda QAYTARMAYMIZ — faqat cookie'ga yozamiz
  const response = NextResponse.json({ ok: true });

  response.cookies.set(SESSION_COOKIE, res.data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: res.data.maxAge || 12 * 60 * 60,
  });

  return response;
}
