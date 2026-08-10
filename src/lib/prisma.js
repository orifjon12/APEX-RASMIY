import { PrismaClient } from "@prisma/client";

// Dev rejimida hot-reload har safar yangi ulanish ochmasligi uchun
// PrismaClient'ni global obyektda saqlaymiz.
//
// Kalit bot/lib/prisma.js dagi bilan bir xil (__apexPrisma) — shunda
// webhook rejimida sayt va bot bitta ulanishlar hovuzini baham ko'radi.
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__apexPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.__apexPrisma = prisma;
