import { prisma } from "../db/prisma.js";
import { startOfToday, startOfWeek } from "../lib/dates.js";

// Admin paneldagi 4 ta ko'rsatkich.
// Hammasi bitta tranzaksiyada — 4 ta alohida borish-kelish o'rniga bitta.
export async function getLeadStats() {
  const [today, week, total, won] = await prisma.$transaction([
    prisma.lead.count({ where: { createdAt: { gte: startOfToday() } } }),
    prisma.lead.count({ where: { createdAt: { gte: startOfWeek() } } }),
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "WON" } }),
  ]);

  return {
    today,
    week,
    total,
    won,
    // Konversiya: sotilganlar ulushi, foizda
    conversion: total > 0 ? Number(((won / total) * 100).toFixed(1)) : 0,
  };
}
