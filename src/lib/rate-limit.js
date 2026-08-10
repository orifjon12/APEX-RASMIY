import { headers } from "next/headers";
import { prisma } from "./prisma";

// Bitta IP dan 1 soatda ruxsat etilgan maksimal zayavkalar soni
const MAX_PER_HOUR = 3;
const WINDOW_MS = 60 * 60 * 1000; // 1 soat

// Haqiqiy IP manzilni aniqlash.
// Railway (va boshqa proxy'lar) orqasida turgani uchun x-forwarded-for ni o'qiymiz.
export async function getClientIp() {
  const h = await headers();

  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    // "mijoz-ip, proxy1, proxy2" — birinchisi mijozniki
    return forwarded.split(",")[0].trim();
  }

  return h.get("x-real-ip") || h.get("cf-connecting-ip") || null;
}

// Shu IP dan oxirgi 1 soatda nechta zayavka kelganini sanaymiz.
// Alohida Redis kerak emas — [ipAddress, createdAt] indeksi bor.
export async function checkRateLimit(ip) {
  // IP aniqlanmasa cheklamaymiz (haqiqiy mijozni bloklab qo'ymaslik uchun)
  if (!ip) return { allowed: true };

  const since = new Date(Date.now() - WINDOW_MS);

  let count;
  try {
    count = await prisma.lead.count({
      where: {
        ipAddress: ip,
        createdAt: { gte: since },
      },
    });
  } catch (err) {
    // Baza javob bermasa (ulanish yo'q, migratsiya qilinmagan va h.k.)
    // bu yerda "qulab" tushmaymiz. Cheklovni o'tkazib yuboramiz —
    // haqiqiy xato keyinroq lead.create da ushlanadi va foydalanuvchiga
    // tushunarli xabar ko'rsatiladi.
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
