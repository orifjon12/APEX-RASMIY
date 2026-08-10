import { PrismaClient } from "@prisma/client";

// Butun backend uchun BITTA Prisma klienti — sayt API'si ham, bot ham
// shu yerdan oladi. Shunda bazaga ortiqcha ulanish ochilmaydi.
//
// `node --watch` bilan qayta yuklanganda yangi klient ochilib ketmasligi
// uchun global obyektda saqlaymiz.
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__apexPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "production" ? ["error"] : ["error", "warn"],
  });

globalForPrisma.__apexPrisma = prisma;
