// Bot uchun Prisma klienti.
//
// Muhim: saytdagi src/lib/prisma.js bilan BIR XIL global kalitni ishlatadi.
// Shu tufayli Next.js jarayonida (webhook rejimi) ikkalasi bitta klientni
// baham ko'radi — bazaga ikki barobar ulanish ochilmaydi.

const { PrismaClient } = require("@prisma/client");

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__apexPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.__apexPrisma = prisma;

module.exports = { prisma };
