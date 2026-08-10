import { verifySessionToken } from "../auth/session.js";

// Himoyalangan yo'llar uchun: `Authorization: Bearer <jwt>` ni tekshiradi.
// Muvaffaqiyatli bo'lsa req.session ga payload yozadi.
//
// Frontend middleware'i ham /admin ni himoyalaydi, lekin u faqat cookie
// BORLIGINI tekshiradi (tez redirect uchun). Haqiqiy tekshiruv — shu yerda.
export async function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");

  if (!token || scheme.toLowerCase() !== "bearer") {
    return res.status(401).json({ ok: false, message: "Avtorizatsiya talab qilinadi" });
  }

  const session = await verifySessionToken(token);

  if (!session) {
    return res.status(401).json({ ok: false, message: "Sessiya muddati tugagan" });
  }

  req.session = session;
  next();
}
