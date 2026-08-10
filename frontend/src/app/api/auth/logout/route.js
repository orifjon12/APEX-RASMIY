// Chiqish: cookie'ni o'chiramiz.
//
// Backend'ga borishning hojati yo'q — JWT holatsiz (stateless), uni
// "bekor qilish" degan tushuncha yo'q. Cookie o'chgach token yo'qoladi.

import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST() {
  const response = NextResponse.json({ ok: true });

  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
