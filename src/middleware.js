import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// /admin/* yo'llarini himoyalaydi.
// Login sahifasi ochiq qoladi, qolgan hamma sahifa sessiya talab qiladi.
export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  // Login sahifasi: allaqachon kirgan bo'lsa — panelga yuboramiz
  if (pathname === "/admin/login") {
    if (session) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Qolgan /admin/* sahifalari
  if (!session) {
    const loginUrl = new URL("/admin/login", request.url);
    // Kirgandan keyin qaytish uchun manzilni saqlaymiz
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
