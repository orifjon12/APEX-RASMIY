// BotUser holatini o'qish va yozish.
//
// Savat ham, dialog bosqichi ham BAZADA saqlanadi — xotirada emas.
// Railway serverni istalgan payt qayta ishga tushirishi mumkin;
// agar holat RAM'da bo'lsa, mijoz buyurtma berayotgan payt yo'qolardi.

const { prisma } = require("./prisma");

// Dialog bosqichlari
const STATES = {
  ORDER_NAME: "ORDER_NAME",
  ORDER_PHONE: "ORDER_PHONE",
  ORDER_STORE_NAME: "ORDER_STORE_NAME",
  ORDER_STORE_TYPE: "ORDER_STORE_TYPE",
  ORDER_CONFIRM: "ORDER_CONFIRM",
  // Buyurtma yaratilayotgan payt — ikki marta bosishdan himoya
  ORDER_SUBMITTING: "ORDER_SUBMITTING",
};

// Foydalanuvchini topadi yoki yaratadi
async function getUser(from) {
  const telegramId = BigInt(from.id);

  const user = await prisma.botUser.upsert({
    where: { telegramId },
    create: {
      telegramId,
      firstName: from.first_name || null,
      username: from.username || null,
    },
    update: {
      // Ism yoki username o'zgargan bo'lishi mumkin
      firstName: from.first_name || null,
      username: from.username || null,
    },
    select: {
      id: true,
      telegramId: true,
      firstName: true,
      phone: true,
      cart: true,
      state: true,
      stateData: true,
    },
  });

  return user;
}

// Savat har doim massiv bo'lishini kafolatlaymiz
function readCart(user) {
  if (!Array.isArray(user?.cart)) return [];

  return user.cart.filter(
    (item) => item && typeof item.productId === "string" && Number.isFinite(item.quantity)
  );
}

async function saveCart(userId, cart) {
  await prisma.botUser.update({
    where: { id: userId },
    data: { cart },
    select: { id: true },
  });
}

async function setState(userId, state, stateData) {
  await prisma.botUser.update({
    where: { id: userId },
    data: {
      state: state || null,
      stateData: stateData === undefined ? undefined : stateData,
    },
    select: { id: true },
  });
}

async function clearState(userId) {
  await prisma.botUser.update({
    where: { id: userId },
    data: { state: null, stateData: null },
    select: { id: true },
  });
}

// Savatdagi mahsulotlarni bazadan olib, to'liq ma'lumot bilan qaytaradi.
// Bitta so'rov — har bir mahsulot uchun alohida so'rov yuborilmaydi.
async function loadCartItems(cart) {
  if (cart.length === 0) return { items: [], total: 0 };

  const products = await prisma.product.findMany({
    where: {
      id: { in: cart.map((c) => c.productId) },
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      price: true,
      category: true,
    },
  });

  const byId = new Map(products.map((p) => [p.id, p]));

  const items = [];
  let total = 0;

  for (const entry of cart) {
    const product = byId.get(entry.productId);

    // Mahsulot o'chirilgan yoki nofaol bo'lsa — savatdan tushib qoladi
    if (!product) continue;

    const quantity = Math.max(1, entry.quantity);
    items.push({ product, quantity });
    total += product.price * quantity;
  }

  return { items, total };
}

module.exports = {
  STATES,
  getUser,
  readCart,
  saveCart,
  setState,
  clearState,
  loadCartItems,
};
