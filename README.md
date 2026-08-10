# smartShop — zayavka qabul qilish sayti

Potensial mijozlardan (do'kon egalari) zayavka qabul qiluvchi landing sahifa va
ular bilan ishlash uchun admin panel.

**Texnologiyalar:** Next.js 15 (App Router, Server Actions), JavaScript + JSX,
Prisma + PostgreSQL, Tailwind CSS.

---

## Imkoniyatlar

**Ommaviy sahifa (`/`)**

- Hero, 6 ta imkoniyat kartasi, zayavka formasi, kontaktli footer
- Telefon maskasi: `+998 94 980 06 16`
- `zod` validatsiyasi, xato xabarlari o'zbek tilida
- Honeypot maydoni (botlarga qarshi)
- Rate limiting: **bitta IP dan 1 soatda 3 ta zayavka**
- Ikki marta yuborishdan himoya (loading holati)

**Admin panel (`/admin`)**

- Login/parol orqali kirish, JWT sessiya HTTP-only cookie'da
- Statistika: bugungi / haftalik / umumiy zayavkalar va konversiya (%)
- Qidiruv (ism, do'kon nomi, telefon), status filtri, sana bo'yicha saralash
- Pagination — sahifada 20 ta
- Bitta zayavka sahifasi: status o'zgartirish, ichki eslatma, `tel:` qo'ng'iroq,
  Telegramda yozish

**Telegram xabarnoma**

- Yangi zayavka kelganda botdan xabar keladi
- Telegram ishlamay qolsa ham zayavka bazaga saqlanadi

---

## 1. Lokal ishga tushirish

### 1.1. Paketlarni o'rnatish

```bash
npm install
```

### 1.2. `.env` faylini yaratish

```bash
cp .env.example .env
```

Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

### 1.3. `.env` ni to'ldirish

**`DATABASE_URL`** — PostgreSQL ulanish satri:

```
DATABASE_URL="postgresql://postgres:parol@localhost:5432/smartshop?schema=public"
```

**`ADMIN_USERNAME`** — o'zingiz tanlagan login.

**`ADMIN_PASSWORD_HASH`** — parolning bcrypt hashi. Yasash:

```bash
npm run hash -- "MeningKuchliParolim123"
```

Chiqqan qatorni `.env` ga nusxalang. **Toza parolni hech qachon faylga yozmang.**

**`AUTH_SECRET`** — JWT imzolash kaliti (kamida 32 belgi):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**`TELEGRAM_BOT_TOKEN`** va **`TELEGRAM_CHAT_ID`** — pastdagi 3-bo'limga qarang.
Bo'sh qoldirsangiz ham sayt ishlaydi, faqat xabar kelmaydi.

### 1.4. Bazani tayyorlash

```bash
npx prisma migrate dev --name init
```

### 1.5. Ishga tushirish

```bash
npm run dev
```

- Landing: http://localhost:3000
- Admin: http://localhost:3000/admin

---

## 2. Kontakt ma'lumotlarini o'zgartirish

Telefon, Telegram username va manzil bitta faylda:

**`src/lib/site.js`**

```js
export const site = {
  name: "smartShop",
  phone: "+998 94 980 06 16",   // ko'rinadigan matn
  phoneRaw: "+998949800616",    // tel: havolasi uchun
  telegram: "ACSEND_STORE",     // @ belgisisiz
  address: "Toshkent sh., Chilonzor tumani, 1-uy",  // ⚠️ hali o'rin egallovchi
  ...
};
```

Bu qiymatlar hero, footer va admin panelda ishlatiladi.

---

## 3. Telegram botni sozlash

1. Telegramda [@BotFather](https://t.me/BotFather) ga yozing → `/newbot`
2. Bot nomini va username'ini bering → **token** olasiz
   → `.env` da `TELEGRAM_BOT_TOKEN`
3. O'z botingizga biror xabar yozing (masalan `/start`)
4. Brauzerda oching:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
5. Javobdagi `"chat":{"id":123456789}` — shu raqam
   → `.env` da `TELEGRAM_CHAT_ID`

Guruhga xabar kelishini xohlasangiz: botni guruhga qo'shing, guruhda xabar yozing
va yuqoridagi `getUpdates` dan guruh `id` sini oling (u manfiy raqam bo'ladi).

---

## 4. Railway'ga deploy qilish

### 4.1. Loyihani GitHub'ga yuklash

```bash
git init
git add .
git commit -m "smartShop zayavka sayti"
git branch -M main
git remote add origin https://github.com/<foydalanuvchi>/<repo>.git
git push -u origin main
```

### 4.2. Railway'da loyiha yaratish

1. [railway.app](https://railway.app) → **New Project**
2. **Deploy from GitHub repo** → repozitoriyni tanlang

### 4.3. PostgreSQL qo'shish

Loyiha ichida **New → Database → Add PostgreSQL**.

Railway avtomatik `DATABASE_URL` o'zgaruvchisini yaratadi. Uni Next.js servisiga
ulash uchun servis → **Variables** → `DATABASE_URL` qiymatiga yozing:

```
${{Postgres.DATABASE_URL}}
```

### 4.4. Qolgan o'zgaruvchilarni qo'shish

Servis → **Variables** bo'limiga quyidagilarni qo'shing:

| O'zgaruvchi | Qiymat |
|---|---|
| `ADMIN_USERNAME` | login |
| `ADMIN_PASSWORD_HASH` | `npm run hash` natijasi |
| `AUTH_SECRET` | 32+ belgili tasodifiy satr |
| `TELEGRAM_BOT_TOKEN` | BotFather tokeni |
| `TELEGRAM_CHAT_ID` | chat id |
| `NEXT_PUBLIC_SITE_URL` | `https://sizning-domeningiz.uz` |

> **Diqqat:** `ADMIN_PASSWORD_HASH` ichida `$` belgilari bor. Railway UI orqali
> qo'ysangiz muammo bo'lmaydi, lekin CLI ishlatsangiz qiymatni qo'shtirnoq ichida
> bering.

### 4.5. Build va migratsiya

`package.json` dagi build buyrug'i migratsiyani o'zi bajaradi:

```json
"build": "prisma generate && node scripts/db-migrate.js && next build"
```

Ya'ni har deployda `prisma/migrations` papkasidagi migratsiyalar bazaga
qo'llaniladi. **Shuning uchun `prisma/migrations` papkasini git'ga qo'shish shart**
(1.4-qadamda yaratiladi).

`scripts/db-migrate.js` — bu oddiy `prisma migrate deploy` ustidagi qobiq.
Agar avvalgi deployda biror migratsiya xato bilan tugagan bo'lsa, Prisma uni
"failed" deb belgilaydi va keyingi barcha deploylar **P3018** xatosi bilan
to'xtaydi (fayl tuzatilgan bo'lsa ham). Skript bu holatni o'zi tanib,
`prisma migrate resolve --rolled-back <nom>` ni bajaradi va migratsiyani
qaytadan qo'llaydi.

> **Muhim:** migratsiya `.sql` fayllari **BOM'siz UTF-8** bo'lishi shart.
> Windows'da faylni `>` yoki `Out-File` bilan yozsangiz, boshiga ko'rinmas BOM
> (`EF BB BF`) qo'shiladi va Postgres `syntax error at or near "﻿"` beradi.
> Loyihadagi `.gitattributes` bunday fayllarni LF'da saqlaydi; fayl yozganda
> kodirovka **UTF-8 (without BOM)** ekaniga ishonch hosil qiling.

### 4.6. Domen

Servis → **Settings → Networking → Generate Domain**, yoki o'z domeningizni ulang.
Keyin `NEXT_PUBLIC_SITE_URL` ni shu manzilga o'zgartiring (SEO/Open Graph uchun).

---

## 5. Loyiha tuzilishi

```
src/
├── middleware.js              /admin/* himoyasi (JWT tekshiruvi)
├── lib/
│   ├── site.js                ⚠️ kontakt ma'lumotlari
│   ├── prisma.js              PrismaClient singleton
│   ├── validation.js          zod sxemalari
│   ├── phone.js               +998 maskasi va normallashtirish
│   ├── rate-limit.js          IP bo'yicha soatlik cheklov
│   ├── telegram.js            xabarnoma (bloklamaydi)
│   ├── auth.js                bcrypt + cookie (faqat Node runtime)
│   ├── session.js             JWT (Edge-safe, middleware uchun)
│   ├── labels.js              enum nomlari, sana formati
│   └── dates.js               Toshkent vaqti bo'yicha sana chegaralari
├── app/
│   ├── layout.jsx             metadata + Open Graph
│   ├── page.jsx               landing
│   ├── actions.js             createLead (Server Action)
│   ├── not-found.jsx
│   └── admin/
│       ├── login/             kirish sahifasi
│       └── (panel)/           himoyalangan sahifalar
│           ├── layout.jsx     admin karkas
│           ├── page.jsx       ro'yxat + statistika
│           ├── actions.js     status / eslatma / chiqish
│           └── [id]/page.jsx  bitta zayavka
└── components/                UI komponentlari (.jsx)
```

`(panel)` — Next.js route group. URL'ga ta'sir qilmaydi, faqat login sahifasi
admin karkasidan tashqarida qolishi uchun kerak.

---

## 6. Xavfsizlik haqida

- Parol kodda saqlanmaydi — faqat `.env` dagi bcrypt hash
- Sessiya HTTP-only cookie'da (JS orqali o'qib bo'lmaydi), 12 soat amal qiladi
- `/admin/*` ikki qavat himoyalangan: middleware + har sahifada `requireSession()`
- Rate limiting bazadagi `[ipAddress, createdAt]` indeksi orqali ishlaydi
- Honeypot maydoni to'ldirilsa yozuv saqlanmaydi
- Login xatosida "login yoki parol noto'g'ri" deyiladi — qaysi biri ekani aytilmaydi

`.env` faylini **hech qachon** git'ga qo'shmang (`.gitignore` da bor).

---

## 7. Buyurtma boti (Telegram)

Mijozlar botda tarif va jihoz tanlab, buyurtma qoldiradi. Bu **saytdagi
xabarnoma botidan boshqa bot** — ikkalasi bir bazadan foydalanadi.

### 7.1. Botni yaratish

[@BotFather](https://t.me/BotFather) → `/newbot` → nom va username bering.
Chiqqan tokenni `.env` ga qo'ying:

```
BOT_TOKEN="..."
TELEGRAM_ADMIN_CHAT_ID="7170573315"
```

### 7.2. Katalogni to'ldirish

```bash
npx prisma migrate deploy   # yangi jadvallar
npm run seed                # 3 ta tarif + 4 ta jihoz
```

Narxlar `scripts/seed-products.js` da — taxminiy, o'zingiznikiga moslang.
Narxlar **bazada** saqlanadi, kodda emas.

### 7.3. Lokal sinov

```bash
npm run bot:dev
```

Long polling ishlatadi — ommaviy URL kerak emas. Telegramda botni oching
va `/start` bosing.

**Nimani tekshirish kerak:**

| Qadam | Kutilgan natija |
|---|---|
| `/start` | Salomlashish + 4 ta tugma |
| Katalog → Tariflar → APEX Standard | Tavsif va narx chiqadi |
| «Savatga qo'shish» | Yuqorida "savatga qo'shildi" bildirishnomasi |
| Boshqa tarif qo'shish | Eskisi almashadi (tarif bittalik) |
| Jihoz qo'shish | Savatga qo'shiladi, tarif joyida qoladi |
| Savat | Ro'yxat va jami summa |
| «Buyurtma berish» | 4 bosqichli savol boshlanadi |
| Telefon bosqichi | «📱 Raqamni yuborish» tugmasi chiqadi |
| «Tasdiqlash» ni tez 2 marta bosish | Faqat bitta buyurtma yaratiladi |
| Admin chatga | Buyurtma xabari + status tugmalari |
| «Bog'landim» tugmasi | Xabar yangilanadi, status o'zgaradi |

Dialogni istalgan payt `/bekor` bilan to'xtatish mumkin.

### 7.4. Production (Railway)

Deploydan keyin bir marta:

```bash
# .env da: WEBHOOK_URL="https://apex.up.railway.app"
npm run bot:webhook
```

Webhook `/api/bot` manziliga o'rnatiladi. Bot Next.js bilan **bitta
servisda** ishlaydi — alohida servis ochish shart emas.

Tekshirish: brauzerda `https://<domen>/api/bot` ochilsa
"APEX bot webhook ishlayapti" chiqishi kerak.

### 7.5. Bot tuzilishi

```
bot/
├── index.js              handlerlarni ulaydi, xatolarni ushlaydi
├── config.js             .env tekshiruvi
├── texts.js              BARCHA matnlar — so'zni shu yerdan o'zgartiring
├── keyboards.js          barcha tugmalar
├── handlers/
│   ├── start.js          /start, menyu, ma'lumot
│   ├── catalog.js        bo'limlar, mahsulotlar, savatga qo'shish
│   ├── cart.js           ko'rish, o'chirish, tozalash
│   ├── order.js          4 bosqichli dialog
│   └── admin.js          admin xabari va statuslar
└── lib/
    ├── prisma.js         sayt bilan bitta ulanishlar hovuzi
    ├── session.js        BotUser holati (savat, bosqich)
    ├── phone.js          +998 normallashtirish
    └── ui.js             xabarni tahrirlash (yangi yubormaslik)
```

**Savat va dialog bosqichi bazada saqlanadi** (`BotUser.cart`, `BotUser.state`).
Railway serverni qayta ishga tushirsa ham mijozning buyurtmasi yo'qolmaydi.

**Narx `OrderItem.price` ga ko'chiriladi** — keyin tarif narxini oshirsangiz,
eski buyurtmalar eski narxda qoladi.

---

## 8. Foydali buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Lokal server |
| `npm run build` | Production build (+ migratsiya) |
| `npm run start` | Production serverni ishga tushirish |
| `npm run db:migrate` | Migratsiyalarni qo'llash (P3018 dan o'zi tiklanadi) |
| `npm run hash -- "parol"` | Parol hashini yasash |
| `npm run telegram:test` | Sayt xabarnomasini sinash |
| `npm run seed` | Bot katalogini to'ldirish |
| `npm run bot:dev` | Botni lokal ishga tushirish |
| `npm run bot:webhook` | Production webhook o'rnatish |
| `npm run db:studio` | Prisma Studio (bazani ko'rish) |
| `npm run db:push` | Sxemani migratsiyasiz bazaga qo'llash |
