// Umumiy proxy: brauzerdan kelgan /api/* so'rovlarini backend'ga uzatadi.
//
// Bu yerda BIZNES-MANTIQ YO'Q va bo'lmasligi ham kerak. Uning bor-yo'g'i
// ikkita vazifasi bor:
//   1. httpOnly cookie'dagi JWT'ni `Authorization: Bearer` ga ko'chirish
//   2. mijozning haqiqiy IP'sini backend'ga yetkazish (rate limiting uchun)
//
// Kirish/chiqish alohida fayllarda (api/auth/login, api/auth/logout), chunki
// ular cookie o'rnatadi/o'chiradi. Qolgan hamma narsa shu yerdan o'tadi.

import { NextResponse } from "next/server";
import { backendFetch, SESSION_COOKIE } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function proxy(request, context) {
  const { path } = await context.params;

  // "leads/abc/status" -> "/api/leads/abc/status"
  const target = "/api/" + path.map(encodeURIComponent).join("/");
  const search = new URL(request.url).search;

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  // GET/HEAD da tana bo'lmaydi
  let body;
  if (request.method !== "GET" && request.method !== "HEAD") {
    const text = await request.text();

    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        return NextResponse.json(
          { ok: false, message: "So'rov formati noto'g'ri" },
          { status: 400 }
        );
      }
    } else {
      body = {};
    }
  }

  try {
    const res = await backendFetch(target + search, {
      method: request.method,
      body,
      token,
      forwardHeaders: request.headers,
    });

    return NextResponse.json(res.data, { status: res.status });
  } catch (err) {
    console.error("[proxy] backend javob bermadi:", err?.message || err);

    return NextResponse.json(
      {
        ok: false,
        message: "Server bilan aloqa yo'q. Birozdan keyin urinib ko'ring.",
      },
      { status: 502 }
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const PUT = proxy;
export const DELETE = proxy;
