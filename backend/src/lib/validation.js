import { z } from "zod";
import { extractDigits } from "./phone.js";
import { LEAD_STATUS_VALUES, STORE_TYPE_VALUES } from "./labels.js";

// Barcha kiruvchi ma'lumot shu yerdagi sxemalardan o'tadi.
// Xato xabarlari o'zbek tilida — ular to'g'ridan-to'g'ri foydalanuvchiga chiqadi.

// ---------- Ommaviy: zayavka formasi ----------
export const leadSchema = z.object({
  fullName: z
    .string({ required_error: "Ism-familiyani kiriting" })
    .trim()
    .min(3, "Ism-familiya kamida 3 ta belgidan iborat bo'lsin")
    .max(100, "Ism-familiya juda uzun (maksimum 100 belgi)"),

  phone: z
    .string({ required_error: "Telefon raqamni kiriting" })
    .trim()
    .refine((v) => extractDigits(v).length === 9, {
      message: "Telefon raqam to'liq emas. Namuna: +998 90 123 45 67",
    }),

  storeName: z
    .string()
    .trim()
    .max(100, "Do'kon nomi juda uzun (maksimum 100 belgi)")
    .optional()
    .or(z.literal("")),

  // errorMap kerak: zod'ning enum uchun standart xabari ingliz tilida bo'ladi
  storeType: z.enum(STORE_TYPE_VALUES, {
    errorMap: () => ({ message: "Do'kon turini tanlang" }),
  }),

  comment: z
    .string()
    .trim()
    .max(1000, "Izoh juda uzun (maksimum 1000 belgi)")
    .optional()
    .or(z.literal("")),

  // Honeypot: bu maydon foydalanuvchiga ko'rinmaydi.
  // Agar to'ldirilgan bo'lsa — demak bot.
  website: z.string().optional(),
});

// ---------- Admin ----------
export const statusSchema = z.object({
  status: z.enum(LEAD_STATUS_VALUES, {
    errorMap: () => ({ message: "Noto'g'ri status" }),
  }),
});

export const noteSchema = z.object({
  note: z.string().trim().max(2000, "Eslatma juda uzun (maksimum 2000 belgi)"),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Loginni kiriting"),
  password: z.string().min(1, "Parolni kiriting"),
});

// Ro'yxat uchun query parametrlari. Hammasi ixtiyoriy — noto'g'ri qiymat
// kelsa xato bermay, xavfsiz standart qiymatga tushamiz.
export const leadQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),

  status: z
    .string()
    .optional()
    .default("")
    .transform((v) => (LEAD_STATUS_VALUES.includes(v) ? v : "")),

  sort: z
    .string()
    .optional()
    .default("desc")
    .transform((v) => (v === "asc" ? "asc" : "desc")),

  page: z
    .string()
    .optional()
    .default("1")
    .transform((v) => {
      const n = parseInt(v, 10);
      return Number.isFinite(n) && n > 0 ? n : 1;
    }),
});

// zod xatolarini { maydon: "xabar" } ko'rinishiga keltiradi
export function fieldErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
