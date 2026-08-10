import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/error.js";
import { env } from "./config/env.js";

export function createApp() {
  const app = express();

  // Railway proxy orqasida turamiz — req.ip va x-forwarded-for to'g'ri o'qilishi uchun
  app.set("trust proxy", true);

  // Server versiyasini oshkor qilmaymiz
  app.disable("x-powered-by");

  // ---------- CORS ----------
  //
  // Odatda brauzer bu yerga to'g'ridan-to'g'ri kelmaydi: u faqat Next.js
  // proxy'siga (o'z domeniga) murojaat qiladi. Lekin API'ni boshqa joydan
  // ham chaqirish kerak bo'lib qolsa, faqat ro'yxatdagi manzillarga ruxsat.
  app.use(
    cors({
      origin(origin, callback) {
        // origin yo'q = server-server so'rovi (Next.js SSR, curl, Telegram)
        if (!origin) return callback(null, true);

        const clean = origin.replace(/\/+$/, "");

        if (env.allowedOrigins.includes(clean)) return callback(null, true);

        // Lokal ishlab chiqish
        if (!env.isProduction && /^http:\/\/localhost:\d+$/.test(clean)) {
          return callback(null, true);
        }

        return callback(new Error(`CORS: ${origin} manziliga ruxsat yo'q`));
      },
      credentials: true,
    })
  );

  // ---------- Body parser ----------
  // Telegram update'lari ham JSON — limit ular uchun ham yetarli
  app.use(express.json({ limit: "1mb" }));

  // ---------- Yo'llar ----------
  app.use("/api", routes);

  // Ildizga kirganda tirikligini ko'rsatamiz
  app.get("/", (req, res) => {
    res.json({ ok: true, service: "apex-backend" });
  });

  // ---------- Xatolar ----------
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
