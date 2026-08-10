// Boshlang'ich katalogni bazaga yozadi.
// Ishlatish:  npm run seed
//
// Qayta ishga tushirsa ham nusxa yaratmaydi (nom bo'yicha yangilaydi).
//
// ⚠️ Narxlar taxminiy — o'zingiznikiga moslang yoki keyin admin paneldan
// o'zgartiring. Kodda narx saqlamaslik uchun hammasi bazaga yoziladi.

// env.js .env ni yuklaydi — DATABASE_URL shundan keladi
import "../src/config/env.js";
import { prisma } from "../src/db/prisma.js";

const products = [
  // ---------- Tariflar ----------
  {
    name: "APEX Lite",
    description:
      "Kichik do'konlar uchun. Sotuv va to'lovlar hisobi, kassa smenasi, oddiy kunlik hisobot.",
    price: 3_000_000,
    category: "TARIFF",
    sortOrder: 1,
  },
  {
    name: "APEX Standard",
    description:
      "Eng ko'p tanlanadigan tarif. Lite'dagi hamma narsa + ombor va qoldiq nazorati, " +
      "hisobotlar, mijozlar bazasi va qarzlar.",
    price: 5_500_000,
    category: "TARIFF",
    sortOrder: 2,
  },
  {
    name: "APEX Pro",
    description:
      "Bir nechta filialli do'konlar uchun. Standard'dagi hamma narsa + filiallar o'rtasida " +
      "qoldiq ko'chirish, integratsiyalar va marketing vositalari.",
    price: 9_000_000,
    category: "TARIFF",
    sortOrder: 3,
  },

  // ---------- Jihozlar ----------
  {
    name: "Shtrix-kod skaneri",
    description: "Simli lazerli skaner. Mahsulotni bir soniyada topib savatga qo'shadi.",
    price: 750_000,
    category: "EQUIPMENT",
    sortOrder: 1,
  },
  {
    name: "Chek printeri",
    description: "80 mm termal printer. Mijozga chek chiqaradi, kassa bilan avtomatik ishlaydi.",
    price: 1_400_000,
    category: "EQUIPMENT",
    sortOrder: 2,
  },
  {
    name: "Narx yorlig'i printeri (X-Printer)",
    description: "Yorliq va shtrix-kod chop etadi. Narx o'zgarganda yangi yorliq bosib chiqaring.",
    price: 1_900_000,
    category: "EQUIPMENT",
    sortOrder: 3,
  },
  {
    name: "Pul yashigi (kassa)",
    description: "Metall pul yashigi. Chek printeri orqali avtomatik ochiladi.",
    price: 900_000,
    category: "EQUIPMENT",
    sortOrder: 4,
  },
];

async function main() {
  console.log("Katalog yozilmoqda...\n");

  for (const product of products) {
    // Nom bo'yicha qidiramiz — qayta ishga tushirilganda nusxa bo'lmasin
    const existing = await prisma.product.findFirst({
      where: { name: product.name },
      select: { id: true },
    });

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: product,
      });
      console.log(`  yangilandi: ${product.name}`);
    } else {
      await prisma.product.create({ data: product });
      console.log(`  qo'shildi:  ${product.name}`);
    }
  }

  const tariffs = await prisma.product.count({ where: { category: "TARIFF" } });
  const equipment = await prisma.product.count({ where: { category: "EQUIPMENT" } });

  console.log(`\n✅ Tayyor. Tariflar: ${tariffs}, jihozlar: ${equipment}`);
}

main()
  .catch((err) => {
    console.error("❌ Xato:", err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
