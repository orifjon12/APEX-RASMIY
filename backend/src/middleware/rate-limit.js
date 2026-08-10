import { prisma } from "../db/prisma.js";

// Bitta IP dan 1 soatda ruxsat etilgan maksimal zayavkalar soni
const MAX_PER_HOUR = 3;
const WINDOW_MS = 60 * 60 * 1000; // 1 soat

// Haqiqiy IP manzilni aniqlash.
//
// Zanjir: brauzer -> (Railway proxy) -> Next.js proxy -> (Railway proxy) -> backend
// Har bir bo'g'in x-forwarded-for ga o'z ko'rgan IP'sini qo'shadi, shuning uchun
// ro'yxatdagi BIRINCHI qiymat — haqiqiy mijoz IP'si.
//
// Diqqat: bu sarlavhani mijoz o'zi ham soxtalashtira oladi. Bu yerda u faqat
// spamdan himoya uchun ishlatiladi (xavfsizlik qarori qabul qilinmaydi),
// shuning uchun bu maqbul.
export function getClientIp(req) {
  const forwarded = req.get("x-forwarded-for");

  if (forwarded) {
    const first = forwarded.split(",")[0].trim();
    if (first) return first;
  }

  return req.get("x-real-ip") || req.get("cf-connecting-ip") || req.ip || null;
}

// Shu IP dan oxirgi 1 soatda nechta zayavka kelganini sanaymiz.
// Alohida Redis kerak emas — [ipAddress, createdAt] indeksi bor.
export async function checkLeadRateLimit(ip) {
  // IP aniqlanmasa cheklamaymiz (haqiqiy mijozni bloklab qo'ymaslik uchun)
  if (!ip) return { allowed: true };

  const since = new Date(Date.now() - WINDOW_MS);

  let count;
  try {
    count = await prisma.lead.count({
      where: { ipAddress: ip, createdAt: { gte: since } },
    });
  } catch (err) {
    // Baza javob bermasa bu yerda "qulab" tushmaymiz. Cheklovni o'tkazib
    // yuboramiz — haqiqiy xato keyinroq lead.create da ushlanadi va
    // foydalanuvchiga tushunarli xabar ko'rsatiladi.
    console.error("[rate-limit] bazaga ulanib bo'lmadi:", err?.message || err);
    return { allowed: true };
  }

  if (count >= MAX_PER_HOUR) {
    return {
      allowed: false,
      message:
        "Siz yaqinda bir necha marta zayavka qoldirdingiz. Iltimos, bir soatdan keyin urinib ko'ring yoki bizga to'g'ridan-to'g'ri qo'ng'iroq qiling.",
    };
  }

  return { allowed: true };
}
