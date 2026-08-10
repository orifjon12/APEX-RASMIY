// Barcha klaviaturalar shu yerda.
//
// Callback ma'lumot formati: "bo'lim:amal:qiymat"
// Masalan: "cat:list:TARIFF", "prod:add:clx123", "cart:del:clx123"

const { InlineKeyboard, Keyboard } = require("grammy");
const { texts } = require("./texts");

// ---------- Asosiy menyu ----------
function mainMenu(cartCount = 0) {
  return new InlineKeyboard()
    .text("🛒 Katalog", "cat:menu")
    .text(cartCount > 0 ? `🧺 Savat (${cartCount})` : "🧺 Savat", "cart:view")
    .row()
    .text("ℹ️ APEX haqida", "info:about")
    .text("📞 Bog'lanish", "info:contact");
}

// ---------- Katalog bo'limlari ----------
function catalogMenu() {
  return new InlineKeyboard()
    .text("💼 Tarif rejalari", "cat:list:TARIFF")
    .row()
    .text("🖨 Qo'shimcha jihozlar", "cat:list:EQUIPMENT")
    .row()
    .text("« Orqaga", "nav:main");
}

// ---------- Mahsulotlar ro'yxati ----------
function productList(products, category) {
  const kb = new InlineKeyboard();

  for (const product of products) {
    kb.text(`${product.name} — ${texts.formatPrice(product.price)}`, `prod:view:${product.id}`).row();
  }

  kb.text("« Katalog", "cat:menu");

  // Ro'yxatdan to'g'ridan-to'g'ri savatga o'tish qulay
  kb.text("🧺 Savat", "cart:view");

  return kb;
}

// ---------- Bitta mahsulot ----------
function productDetail(product) {
  return new InlineKeyboard()
    .text("➕ Savatga qo'shish", `prod:add:${product.id}`)
    .row()
    .text("« Ro'yxatga", `cat:list:${product.category}`)
    .text("🧺 Savat", "cart:view");
}

// ---------- Savat ----------
function cartMenu(hasItems) {
  const kb = new InlineKeyboard();

  if (hasItems) {
    kb.text("✅ Buyurtma berish", "order:start").row();
    kb.text("🗑 O'chirish", "cart:removeMenu").text("🧹 Tozalash", "cart:clear").row();
  }

  kb.text("🛒 Katalog", "cat:menu").text("« Menyu", "nav:main");

  return kb;
}

// ---------- Savatdan o'chirish ----------
function cartRemoveMenu(items) {
  const kb = new InlineKeyboard();

  for (const item of items) {
    kb.text(`❌ ${item.product.name}`, `cart:del:${item.product.id}`).row();
  }

  kb.text("« Savat", "cart:view");

  return kb;
}

// ---------- Oddiy "orqaga" ----------
function backToMain() {
  return new InlineKeyboard().text("« Menyu", "nav:main");
}

// ---------- Buyurtma bosqichlari ----------

// Telefon so'rash: request_contact tugmasi.
// Qo'lda yozish ham mumkin — shuning uchun oddiy klaviatura, majburiy emas.
function phoneKeyboard() {
  return new Keyboard()
    .requestContact("📱 Raqamni yuborish")
    .row()
    .text("❌ Bekor qilish")
    .resized();
}

function storeTypeKeyboard() {
  const kb = new InlineKeyboard();

  texts.storeTypes.forEach((type, index) => {
    kb.text(type.label, `order:storeType:${index}`);
    if (index % 2 === 1) kb.row();
  });

  kb.row().text("❌ Bekor qilish", "order:cancel");

  return kb;
}

function confirmKeyboard() {
  return new InlineKeyboard()
    .text("✅ Tasdiqlash", "order:confirm")
    .row()
    .text("❌ Bekor qilish", "order:cancel");
}

// Buyurtma yakunlangach ko'rsatiladigan tugma
function afterOrderKeyboard() {
  return new InlineKeyboard().text("« Asosiy menyu", "nav:main");
}

// ---------- Admin ----------
function adminOrderKeyboard(orderId, status) {
  const kb = new InlineKeyboard();

  // Joriy statusni qayta bosishning ma'nosi yo'q — uni ko'rsatmaymiz
  if (status !== "CONTACTED") kb.text("📞 Bog'landim", `adm:st:CONTACTED:${orderId}`);
  if (status !== "PAID") kb.text("💰 To'landi", `adm:st:PAID:${orderId}`);
  kb.row();
  if (status !== "CANCELLED") kb.text("❌ Bekor qilindi", `adm:st:CANCELLED:${orderId}`);

  return kb;
}

module.exports = {
  mainMenu,
  catalogMenu,
  productList,
  productDetail,
  cartMenu,
  cartRemoveMenu,
  backToMain,
  phoneKeyboard,
  storeTypeKeyboard,
  confirmKeyboard,
  afterOrderKeyboard,
  adminOrderKeyboard,
};
