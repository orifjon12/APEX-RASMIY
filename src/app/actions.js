"use server";

import { prisma } from "@/lib/prisma";
import { leadSchema, fieldErrors } from "@/lib/validation";
import { normalizePhone } from "@/lib/phone";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendTelegramNotification } from "@/lib/telegram";

// Zayavkani qabul qilish.
// Qaytadi: { ok: true } yoki { ok: false, message?, errors? }
export async function createLead(_prevState, formData) {
  // 1) Ma'lumotlarni yig'amiz
  const raw = {
    fullName: formData.get("fullName") ?? "",
    phone: formData.get("phone") ?? "",
    storeName: formData.get("storeName") ?? "",
    storeType: formData.get("storeType") ?? "",
    comment: formData.get("comment") ?? "",
    website: formData.get("website") ?? "", // honeypot
  };

  // 2) Honeypot: bu maydonni faqat bot to'ldiradi.
  // Botga "muvaffaqiyat" ko'rsatamiz, lekin hech narsa saqlamaymiz.
  if (raw.website) {
    console.warn("[lead] honeypot ishga tushdi — bot deb hisoblandi");
    return { ok: true };
  }

  // 3) Validatsiya
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: fieldErrors(parsed.error) };
  }

  const data = parsed.data;

  // 4) Rate limiting: 1 IP — 1 soatda 3 ta zayavka
  const ip = await getClientIp();
  const limit = await checkRateLimit(ip);
  if (!limit.allowed) {
    return { ok: false, message: limit.message };
  }

  // 5) Bazaga saqlaymiz
  let lead;
  try {
    lead = await prisma.lead.create({
      data: {
        fullName: data.fullName,
        phone: normalizePhone(data.phone),
        storeName: data.storeName || null,
        storeType: data.storeType,
        comment: data.comment || null,
        ipAddress: ip,
      },
      select: {
        id: true,
        fullName: true,
        phone: true,
        storeName: true,
        storeType: true,
        comment: true,
      },
    });
  } catch (err) {
    console.error("[lead] bazaga saqlashda xato:", err);
    return {
      ok: false,
      message:
        "Texnik xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring yoki telefon orqali bog'laning.",
    };
  }

  // 6) Telegram xabari — zayavka allaqachon saqlangan.
  // Bu yerdagi xato foydalanuvchiga ta'sir qilmaydi (telegram.js ichida try/catch).
  await sendTelegramNotification(lead);

  return { ok: true };
}
