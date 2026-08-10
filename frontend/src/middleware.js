import { NextResponse } from "next/server";

// /admin/* yo'llarini himoyalaydi.
//
// DIQQAT: bu yerda faqat cookie BORLIGI tekshiriladi — imzo tekshirilmaydi.
// Sabab: tokenni tekshirish maxfiy kalitni talab qiladi, kalit esa faqat
// backend'da turishi kerak. Soxta cookie bilan kelgan odam sahifa
// karkasidan nariga o'tolmaydi: ma'lumot so'ralganda backend 401 qaytaradi
// va server-api.js uni login sahifasiga qaytaradi.
//
// Ya'ni bu middleware — tezkor redirect uchun qulaylik, himoya emas.
// Haqiqiy himoya backend'dagi requireAuth'da.

const SESSION_COOKIE = "apex_session";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  // Login sahifasi: allaqachon kirgan bo'lsa — panelga yuboramiz
  if (pathname === "/admin/login") {
    if (hasSession) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Qolgan /admin/* sahifalari
  if (!hasSession) {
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
