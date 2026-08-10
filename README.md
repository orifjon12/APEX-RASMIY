# APEX — zayavka qabul qilish tizimi

Potensial mijozlardan (do'kon egalari) zayavka qabul qiluvchi landing sahifa,
ular bilan ishlash uchun admin panel va buyurtma qabul qiluvchi Telegram bot.

Loyiha **ikkita mustaqil servisga** ajratilgan:

| Papka | Nima | Texnologiya |
|---|---|---|
| **`backend/`** | REST API + Telegram bot + baza | Express, Prisma, PostgreSQL, grammY |
| **`frontend/`** | Landing va admin panel (UI) | Next.js 15, React 19, Tailwind CSS |

`backend/` ichida bironta React komponenti yo'q. `frontend/` ichida bironta
Prisma so'rovi, bcrypt yoki bot kodi yo'q — u faqat backend'ga HTTP orqali
murojaat qiladi.

---

## Arxitektura

```
                        ┌──────────────────────────────────────┐
   Brauzer  ──────────► │  frontend/  (Next.js, port 3000)     │
                        │                                      │
                        │  • sahifalar va komponentlar         │
                        │  • src/app/api/  — YUPQA PROXY       │
                        │    (biznes-mantiq yo'q: cookie'dagi  │
                        │     JWT ni Bearer sarlavhasiga       │
                        │     ko'chiradi, IP ni uzatadi)       │
                        └───────────────┬──────────────────────┘
                                        │  HTTP + Bearer token
                                        ▼
                        ┌──────────────────────────────────────┐
                        │  backend/   (Express, port 4000)     │
                        │                                      │
   Telegram ──────────► │  • /api/auth, /api/leads, /api/stats │
   (webhook)            │  • /api/bot — bot webhook            │
                        │  • validatsiya, rate limit, JWT      │
                        └───────────────┬──────────────────────┘
                                        ▼
                                  PostgreSQL
```

### Nega brauzer backend'ga to'g'ridan-to'g'ri bormaydi?

Agar borsa, sessiya cookie'si **uchinchi tomon cookie'siga** aylanadi.
Safari uni butunlay bloklaydi, Chrome ham bloklashga o'tmoqda — admin panel
ishlamay qolardi.

Shuning uchun brauzer har doim **o'z domeniga** (`/api/...`) murojaat qiladi,
Next.js esa so'rovni backend'ga uzatadi. Natijada:

- cookie **birinchi tomon** bo'lib qoladi — hamma brauzerda ishlaydi
- JWT `httpOnly` cookie'da — brauzerdagi JavaScript uni ko'rmaydi (XSS'dan himoya)
- CORS muammosi umuman tug'ilmaydi

Proxy'da hech qanday biznes-mantiq yo'q va bo'lmasligi kerak — u atigi 60 qator
(`frontend/src/app/api/[...path]/route.js`).

### Himoya qatlamlari

| Qatlam | Nima qiladi |
|---|---|
| `frontend/src/middleware.js` | Cookie **bor-yo'qligini** ko'radi → tez redirect. Bu qulaylik, himoya emas. |
| `backend` `requireAuth` | JWT imzosini **haqiqatan** tekshiradi. Yagona haqiqiy himoya. |

Maxfiy kalit (`AUTH_SECRET`) faqat backend'da. Frontend tokenni tekshirmaydi —
soxta cookie bilan kelgan odam backend'dan 401 oladi va login sahifasiga qaytadi.

---

## Imkoniyatlar

**Landing (`/`)**

- Hero, imkoniyat kartalari, zayavka formasi, kontaktli footer
- Telefon maskasi: `+998 94 980 06 16`
- `zod` validatsiyasi (backend'da), xato xabarlari o'zbek tilida
- Honeypot maydoni (botlarga qarshi)
- Rate limiting: **bitta IP dan 1 soatda 3 ta zayavka**

**Admin panel (`/admin`)**

- Login/parol orqali kirish, JWT sessiya `httpOnly` cookie'da (12 soat)
- Statistika: bugungi / haftalik / umumiy zayavkalar va konversiya (%)
- Qidiruv (ism, do'kon nomi, telefon), status filtri, saralash, pagination
- Bitta zayavka sahifasi: status, ichki eslatma, `tel:` qo'ng'iroq, Telegram
- Backend javob bermasa — oq ekran emas, tushunarli xabar va "qaytadan urinish"

**Telegram**

- Yangi zayavka kelganda xabarnoma botidan xabar keladi
- Alohida buyurtma boti: katalog, savat, 4 bosqichli buyurtma dialogi

---

## 1. Lokal ishga tushirish

### 1.1. Paketlarni o'rnatish

Ildizdan bitta buyruq bilan ikkalasini ham:

```bash
npm install          # faqat concurrently (dev qulayligi uchun)
npm run install:all  # backend va frontend paketlari
```

### 1.2. `.env` fayllarini yaratish

**Ikkita alohida fayl** — har servisning o'ziniki:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Windows (PowerShell):

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

### 1.3. `backend/.env` ni to'ldirish

**`DATABASE_URL`** — PostgreSQL ulanish satri:

```
DATABASE_URL="postgresql://postgres:parol@localhost:5432/apex?schema=public"
```

**`ADMIN_USERNAME`** — o'zingiz tanlagan login.

**`ADMIN_PASSWORD_HASH`** — parolning bcrypt hashi. Yasash:

```bash
npm run hash -- "MeningKuchliParolim123"
```

Chiqqan qatorni `backend/.env` ga nusxalang.
**Toza parolni hech qachon faylga yozmang.**

**`AUTH_SECRET`** — JWT imzolash kaliti (kamida 32 belgi):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**`FRONTEND_URL`** — CORS uchun, lokalda `http://localhost:3000`.

**`TELEGRAM_BOT_TOKEN`** va **`TELEGRAM_CHAT_ID`** — 3-bo'limga qarang.
Bo'sh qoldirsangiz ham hammasi ishlaydi, faqat xabar kelmaydi.

### 1.4. `frontend/.env.local` ni to'ldirish

Bor-yo'g'i ikkita qiymat:

```
BACKEND_URL="http://localhost:4000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

> `BACKEND_URL` da `NEXT_PUBLIC_` prefiksi **yo'q** — bu ataylab. Backend
> manzilini faqat Next.js serveri bilishi kerak, brauzer emas.

### 1.5. Bazani tayyorlash

```bash
npm run db:migrate   # jadvallarni yaratadi
npm run seed         # bot katalogi: 3 ta tarif + 4 ta jihoz
```

### 1.6. Ishga tushirish

```bash
npm run dev          # backend va frontend birgalikda
```

Yoki alohida terminallarda:

```bash
npm run dev:backend    # http://localhost:4000
npm run dev:frontend   # http://localhost:3000
```

- Landing: http://localhost:3000
- Admin: http://localhost:3000/admin
- API tekshiruvi: http://localhost:4000/api/health

---

## 2. Kontakt ma'lumotlarini o'zgartirish

Telefon, Telegram username va manzil bitta faylda:

**`frontend/src/lib/site.js`**

```js
export const site = {
  name: "APEX",
  phone: "+998 94 980 06 16",   // ko'rinadigan matn
  phoneRaw: "+998949800616",    // tel: havolasi uchun
  telegram: "ACSEND_STORE",     // @ belgisisiz
  ...
};
```

> Bot ham kontaktlarni ko'rsatadi. Backend frontend fayllarini import qilmaydi,
> shuning uchun bot uchun ular `backend/src/bot/handlers/start.js` boshida
> alohida turadi. Birini o'zgartirsangiz, ikkinchisini ham yangilang.

---

## 3. Telegram xabarnoma botini sozlash

1. Telegramda [@BotFather](https://t.me/BotFather) ga yozing → `/newbot`
2. Bot nomini va username'ini bering → **token** olasiz
   → `backend/.env` da `TELEGRAM_BOT_TOKEN`
3. O'z botingizga biror xabar yozing (masalan `/start`)
4. Brauzerda oching:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
5. Javobdagi `"chat":{"id":123456789}` — shu raqam
   → `backend/.env` da `TELEGRAM_CHAT_ID`

Tekshirish:

```bash
npm run telegram:test
```

---

## 4. Railway'ga deploy qilish

Endi **ikkita servis** kerak: bittasi `backend/`, ikkinchisi `frontend/`.

### 4.1. GitHub'ga yuklash

```bash
git add .
git commit -m "backend va frontend ajratildi"
git push
```

### 4.2. PostgreSQL qo'shish

Loyiha ichida **New → Database → Add PostgreSQL**.

### 4.3. Backend servisi

**New → GitHub Repo** → repozitoriyni tanlang, so'ng:

**Settings → Root Directory:** `backend`

**Variables:**

| O'zgaruvchi | Qiymat |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `ADMIN_USERNAME` | login |
| `ADMIN_PASSWORD_HASH` | `npm run hash` natijasi |
| `AUTH_SECRET` | 32+ belgili tasodifiy satr |
| `FRONTEND_URL` | `https://<frontend-domeni>` |
| `TELEGRAM_BOT_TOKEN` | xabarnoma boti tokeni |
| `TELEGRAM_CHAT_ID` | chat id |
| `BOT_TOKEN` | buyurtma boti tokeni (ixtiyoriy) |
| `TELEGRAM_ADMIN_CHAT_ID` | admin chat id |
| `WEBHOOK_URL` | `https://<backend-domeni>` |
| `BOT_WEBHOOK_SECRET` | tasodifiy satr |

> `PORT` ni qo'lda qo'shmang — Railway o'zi beradi. `FRONTEND_URL` ni frontend domeni
> tayyor bo'lgach qo'shasiz — usiz ham backend ishga tushadi (faqat ogohlantiradi).

> **Diqqat:** `ADMIN_PASSWORD_HASH` ichida `$` belgilari bor. Railway UI orqali
> qo'ysangiz muammo bo'lmaydi, CLI ishlatsangiz qiymatni qo'shtirnoq ichida bering.

**Settings → Networking → Generate Domain** — backend'ga ham domen kerak
(Telegram webhook shu manzilga keladi).

### 4.4. Frontend servisi

Xuddi shu repozitoriydan **yana bitta servis** yarating:

**Settings → Root Directory:** `frontend`

**Variables:**

| O'zgaruvchi | Qiymat |
|---|---|
| `BACKEND_URL` | `https://<backend-domeni>` |
| `NEXT_PUBLIC_SITE_URL` | `https://<frontend-domeni>` |

> Ikkalasi bitta Railway loyihasida bo'lsa, `BACKEND_URL` uchun ichki manzilni
> ishlatish tezroq va bepul:
> `http://<backend-servis-nomi>.railway.internal:4000`

### 4.5. Build va migratsiya

Har servis o'z `package.json` idagi build buyrug'ini bajaradi:

```json
// backend
"build": "prisma generate && node scripts/db-migrate.js"
"start": "node src/server.js"

// frontend
"build": "next build"
"start": "next start"
```

Ya'ni migratsiyalar **backend deployida** qo'llaniladi.

`backend/scripts/db-migrate.js` — bu oddiy `prisma migrate deploy` ustidagi
qobiq. Agar avvalgi deployda biror migratsiya xato bilan tugagan bo'lsa,
Prisma uni "failed" deb belgilaydi va keyingi barcha deploylar **P3018**
xatosi bilan to'xtaydi (fayl tuzatilgan bo'lsa ham). Skript bu holatni o'zi
tanib, `prisma migrate resolve --rolled-back <nom>` ni bajaradi va
migratsiyani qaytadan qo'llaydi.

> **Muhim:** migratsiya `.sql` fayllari **BOM'siz UTF-8** bo'lishi shart.
> Windows'da faylni `>` yoki `Out-File` bilan yozsangiz, boshiga ko'rinmas BOM
> (`EF BB BF`) qo'shiladi va Postgres `syntax error at or near "﻿"` beradi.
> Loyihadagi `.gitattributes` bunday fayllarni LF'da saqlaydi; fayl yozganda
> kodirovka **UTF-8 (without BOM)** ekaniga ishonch hosil qiling.

---

## 5. API yo'llari

Hammasi `backend` da, `/api` prefiksi bilan.

| Metod | Yo'l | Kim uchun | Vazifasi |
|---|---|---|---|
| `GET` | `/api/health` | ochiq | Servis tirikmi |
| `POST` | `/api/auth/login` | ochiq | Login → JWT qaytaradi |
| `GET` | `/api/auth/me` | token | Token hali yaroqlimi |
| `POST` | `/api/leads` | ochiq | Yangi zayavka (rate limit) |
| `GET` | `/api/leads` | token | Ro'yxat: `?q=&status=&sort=&page=` |
| `GET` | `/api/leads/:id` | token | Bitta zayavka |
| `PATCH` | `/api/leads/:id/status` | token | Statusni o'zgartirish |
| `PATCH` | `/api/leads/:id/note` | token | Ichki eslatma |
| `GET` | `/api/stats` | token | Statistika |
| `POST` | `/api/bot` | Telegram | Bot webhook |

Javob formati doim bir xil: `{ ok: true, ... }` yoki
`{ ok: false, message }` / `{ ok: false, errors: { maydon: "xabar" } }`.

Chiqish (`/api/auth/logout`) backend'da yo'q — JWT holatsiz, cookie'ni
frontend o'zi o'chiradi.

---

## 6. Loyiha tuzilishi

```
backend/
├── prisma/
│   ├── schema.prisma          modellar va enum'lar
│   └── migrations/            ⚠️ git'ga qo'shilishi SHART
├── scripts/
│   ├── db-migrate.js          migratsiya (P3018 dan o'zi tiklanadi)
│   ├── hash-password.js       bcrypt hash yasash
│   ├── seed-products.js       bot katalogi
│   ├── set-webhook.js         webhook o'rnatish
│   ├── bot-dev.js             lokal bot (long polling)
│   └── test-telegram.js       xabarnomani sinash
└── src/
    ├── server.js              ishga tushirish, webhook, tartibli to'xtash
    ├── app.js                 Express: CORS, JSON, yo'llar
    ├── config/env.js          BARCHA .env qiymatlari shu yerda
    ├── db/prisma.js           PrismaClient (sayt ham, bot ham shu bitta)
    ├── routes/                HTTP qatlami — faqat so'rov/javob
    │   ├── auth.routes.js
    │   ├── lead.routes.js
    │   ├── stats.routes.js
    │   └── bot.routes.js
    ├── services/              biznes-mantiq — baza va Telegram
    │   ├── lead.service.js
    │   ├── stats.service.js
    │   └── telegram.service.js
    ├── middleware/
    │   ├── require-auth.js    Bearer token tekshiruvi
    │   ├── rate-limit.js      IP bo'yicha soatlik cheklov
    │   └── error.js           404 va oxirgi himoya qatlami
    ├── auth/
    │   ├── session.js         JWT yasash/tekshirish (jose)
    │   └── password.js        bcrypt solishtirish
    ├── lib/
    │   ├── validation.js      zod sxemalari
    │   ├── phone.js           +998 normallashtirish
    │   ├── labels.js          enum qiymatlari va nomlari
    │   └── dates.js           Toshkent vaqti bo'yicha chegaralar
    └── bot/
        ├── index.js           handlerlarni ulaydi, xatolarni ushlaydi
        ├── texts.js           BARCHA matnlar — so'zni shu yerdan o'zgartiring
        ├── keyboards.js       barcha tugmalar
        ├── handlers/          start, catalog, cart, order, admin
        └── lib/
            ├── session.js     BotUser holati (savat, bosqich)
            └── ui.js          xabarni tahrirlash (yangi yubormaslik)

frontend/
├── next.config.mjs, tailwind.config.js, postcss.config.mjs, jsconfig.json
└── src/
    ├── middleware.js          /admin/* uchun tez redirect
    ├── lib/
    │   ├── backend.js         backend'ga so'rov (FAQAT server tomonda)
    │   ├── server-api.js      server komponentlari uchun
    │   ├── client-api.js      brauzer uchun (/api proxy orqali)
    │   ├── site.js            ⚠️ kontakt ma'lumotlari
    │   ├── labels.js          nomlar va ranglar (UI)
    │   ├── phone.js           input maskasi
    │   └── nav-config.js      menyu tuzilishi
    ├── app/
    │   ├── layout.jsx         metadata + Open Graph
    │   ├── page.jsx           landing
    │   ├── not-found.jsx
    │   ├── api/               ⚙️ YUPQA PROXY — biznes-mantiq yo'q
    │   │   ├── [...path]/route.js    hammasini backend'ga uzatadi
    │   │   └── auth/
    │   │       ├── login/route.js    token → httpOnly cookie
    │   │       └── logout/route.js   cookie'ni o'chiradi
    │   └── admin/
    │       ├── error.jsx      layout yiqilsa
    │       ├── login/         kirish sahifasi
    │       └── (panel)/       himoyalangan sahifalar
    │           ├── layout.jsx admin karkas
    │           ├── error.jsx  sahifa xatolari
    │           ├── page.jsx   ro'yxat + statistika
    │           └── [id]/      bitta zayavka
    └── components/            UI komponentlari (.jsx)
```

`(panel)` — Next.js route group. URL'ga ta'sir qilmaydi, faqat login sahifasi
admin karkasidan tashqarida qolishi uchun kerak.

### Takrorlangan fayllar haqida

Ikki servis bir-birini import qila olmaydi, shuning uchun uchta kichik fayl
ikki nusxada turadi. Bu ataylab — "shared" papka ikkalasini ham bir-biriga
bog'lab qo'yardi:

| Fayl | Backend'da | Frontend'da |
|---|---|---|
| `phone.js` | normalizePhone (bazaga saqlash) | formatPhone (input maskasi) |
| `labels.js` | enum qiymatlari (validatsiya) | nomlar + Tailwind ranglari |
| kontaktlar | `bot/handlers/start.js` | `lib/site.js` |

`prisma/schema.prisma` ga yangi enum qiymati qo'shsangiz, ikkala `labels.js`
ni ham yangilang.

---

## 7. Xavfsizlik haqida

- Parol kodda saqlanmaydi — faqat `.env` dagi bcrypt hash
- `AUTH_SECRET` faqat backend'da; frontend tokenni tekshirmaydi
- JWT `httpOnly` cookie'da — brauzerdagi JS uni ko'rmaydi, XSS'da o'g'irlanmaydi
- Token javob tanasida qaytarilmaydi (`/api/auth/login` faqat `{ ok: true }`)
- `/admin/*` ikki qavat: middleware (tez redirect) + backend `requireAuth` (haqiqiy)
- Rate limiting bazadagi `[ipAddress, createdAt]` indeksi orqali
- Honeypot maydoni to'ldirilsa yozuv saqlanmaydi
- Login xatosida qaysi maydon noto'g'ri ekani aytilmaydi
- CORS: faqat `FRONTEND_URL` dagi manzillarga ruxsat

`.env` fayllarini **hech qachon** git'ga qo'shmang (`.gitignore` da bor).

---

## 8. Buyurtma boti (Telegram)

Mijozlar botda tarif va jihoz tanlab, buyurtma qoldiradi. Bu **xabarnoma
botidan boshqa bot** — ikkalasi bir bazadan foydalanadi.

### 8.1. Botni yaratish

[@BotFather](https://t.me/BotFather) → `/newbot` → nom va username bering.
Tokenni `backend/.env` ga qo'ying:

```
BOT_TOKEN="..."
TELEGRAM_ADMIN_CHAT_ID="7170573315"
```

`BOT_TOKEN` bo'sh bo'lsa bot butunlay o'chadi — sayt API'si ishlayveradi.

### 8.2. Katalogni to'ldirish

```bash
npm run seed    # 3 ta tarif + 4 ta jihoz
```

Narxlar `backend/scripts/seed-products.js` da — taxminiy, o'zingiznikiga
moslang. Narxlar **bazada** saqlanadi, kodda emas.

### 8.3. Lokal sinov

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

### 8.4. Production

Backend production rejimida ishga tushganda webhook'ni **o'zi o'rnatadi**
(`WEBHOOK_URL` berilgan bo'lsa). Qo'lda hech narsa qilish shart emas.

Majburan yangilash kerak bo'lsa:

```bash
npm run bot:webhook
```

Webhook `<WEBHOOK_URL>/api/bot` manziliga o'rnatiladi — bu **backend**
servisining domeni, frontend emas.

Tekshirish: brauzerda `https://<backend-domeni>/api/bot` ochilsa
"APEX bot webhook ishlayapti" chiqishi kerak.

**Savat va dialog bosqichi bazada saqlanadi** (`BotUser.cart`, `BotUser.state`).
Railway serverni qayta ishga tushirsa ham mijozning buyurtmasi yo'qolmaydi.

**Narx `OrderItem.price` ga ko'chiriladi** — keyin tarif narxini oshirsangiz,
eski buyurtmalar eski narxda qoladi.

---

## 9. Foydali buyruqlar

Ildizdan (ikkala servisga ham tegishli):

| Buyruq | Vazifasi |
|---|---|
| `npm run install:all` | Ikkala servis paketlarini o'rnatish |
| `npm run dev` | Backend + frontend birgalikda |
| `npm run dev:backend` | Faqat backend (port 4000) |
| `npm run dev:frontend` | Faqat frontend (port 3000) |
| `npm run build` | Ikkalasini build qilish |
| `npm run db:migrate` | Migratsiyalar (P3018 dan o'zi tiklanadi) |
| `npm run seed` | Bot katalogini to'ldirish |
| `npm run hash -- "parol"` | Parol hashini yasash |
| `npm run telegram:test` | Xabarnomani sinash |
| `npm run bot:dev` | Botni lokal ishga tushirish |
| `npm run bot:webhook` | Webhook o'rnatish |

Faqat backend'da (`cd backend`):

| Buyruq | Vazifasi |
|---|---|
| `npm run db:studio` | Prisma Studio (bazani ko'rish) |
| `npm run db:push` | Sxemani migratsiyasiz bazaga qo'llash |
| `npm start` | Production serverni ishga tushirish |
