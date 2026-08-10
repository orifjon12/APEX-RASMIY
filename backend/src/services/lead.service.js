import { prisma } from "../db/prisma.js";
import { normalizePhone, extractDigits } from "../lib/phone.js";
import { LEAD_STATUS_VALUES } from "../lib/labels.js";
import { checkLeadRateLimit } from "../middleware/rate-limit.js";
import { sendTelegramNotification } from "./telegram.service.js";

const PER_PAGE = 20;

// Ro'yxatda ko'rinadigan ustunlar (comment/note/ip olinmaydi — kerak emas)
const LIST_FIELDS = {
  id: true,
  fullName: true,
  phone: true,
  storeName: true,
  storeType: true,
  status: true,
  createdAt: true,
};

const DETAIL_FIELDS = {
  ...LIST_FIELDS,
  comment: true,
  note: true,
  ipAddress: true,
  updatedAt: true,
};

// Qidiruv/filtr shartini yasaymiz
function buildWhere({ q, status }) {
  const where = {};

  if (status && LEAD_STATUS_VALUES.includes(status)) {
    where.status = status;
  }

  if (q) {
    const digits = extractDigits(q);

    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { storeName: { contains: q, mode: "insensitive" } },
      // Telefon bazada +998901234567 ko'rinishida — faqat raqamlar bo'yicha qidiramiz
      ...(digits ? [{ phone: { contains: digits } }] : []),
    ];
  }

  return where;
}

// ---------- Ommaviy: yangi zayavka ----------
//
// Qaytadi: { ok: true } yoki { ok: false, message?, errors? }
// Bu yerdagi hech qanday xato "otilmaydi" — foydalanuvchiga har doim
// tushunarli javob qaytadi.
export async function createLead(data, ip) {
  // Rate limiting: 1 IP — 1 soatda 3 ta zayavka
  const limit = await checkLeadRateLimit(ip);
  if (!limit.allowed) {
    return { ok: false, status: 429, message: limit.message };
  }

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
      status: 500,
      message:
        "Texnik xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring yoki telefon orqali bog'laning.",
    };
  }

  // Telegram xabari — zayavka allaqachon saqlangan.
  // Bu yerdagi xato mijozga ta'sir qilmaydi (telegram.service ichida try/catch).
  await sendTelegramNotification(lead);

  return { ok: true };
}

// ---------- Admin: ro'yxat ----------
export async function listLeads({ q, status, sort, page }) {
  const where = buildWhere({ q, status });

  // Hamma so'rov bitta tranzaksiyada, aniq sonda — N+1 yo'q
  const [filteredCount, leads] = await prisma.$transaction([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: sort },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: LIST_FIELDS,
    }),
  ]);

  return {
    leads,
    total: filteredCount,
    page,
    perPage: PER_PAGE,
    totalPages: Math.max(1, Math.ceil(filteredCount / PER_PAGE)),
  };
}

// ---------- Admin: bitta zayavka ----------
export async function getLead(id) {
  return await prisma.lead.findUnique({
    where: { id },
    select: DETAIL_FIELDS,
  });
}

// ---------- Admin: statusni o'zgartirish ----------
export async function updateLeadStatus(id, status) {
  try {
    await prisma.lead.update({
      where: { id },
      data: { status },
      select: { id: true },
    });
    return { ok: true, message: "Status yangilandi" };
  } catch (err) {
    // P2025 = yozuv topilmadi
    if (err?.code === "P2025") {
      return { ok: false, status: 404, message: "Zayavka topilmadi" };
    }

    console.error("[lead] statusni yangilashda xato:", err);
    return { ok: false, status: 500, message: "Saqlanmadi. Qaytadan urinib ko'ring." };
  }
}

// ---------- Admin: ichki eslatma ----------
export async function updateLeadNote(id, note) {
  try {
    await prisma.lead.update({
      where: { id },
      data: { note: note || null },
      select: { id: true },
    });
    return { ok: true, message: "Eslatma saqlandi" };
  } catch (err) {
    if (err?.code === "P2025") {
      return { ok: false, status: 404, message: "Zayavka topilmadi" };
    }

    console.error("[lead] eslatmani saqlashda xato:", err);
    return { ok: false, status: 500, message: "Saqlanmadi. Qaytadan urinib ko'ring." };
  }
}
