import { z } from "zod";
import { extractDigits } from "./phone";
import { LEAD_STATUS_VALUES, STORE_TYPE_VALUES } from "./labels";

// Zayavka formasi uchun sxema. Xato xabarlari o'zbek tilida.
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

// Admin: statusni o'zgartirish
export const statusSchema = z.object({
  id: z.string().min(1, "Zayavka topilmadi"),
  status: z.enum(LEAD_STATUS_VALUES, {
    errorMap: () => ({ message: "Noto'g'ri status" }),
  }),
});

// Admin: ichki eslatma
export const noteSchema = z.object({
  id: z.string().min(1, "Zayavka topilmadi"),
  note: z.string().trim().max(2000, "Eslatma juda uzun (maksimum 2000 belgi)"),
});

// Admin: login
export const loginSchema = z.object({
  username: z.string().trim().min(1, "Loginni kiriting"),
  password: z.string().min(1, "Parolni kiriting"),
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
