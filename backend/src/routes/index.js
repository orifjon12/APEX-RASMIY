import { Router } from "express";
import authRoutes from "./auth.routes.js";
import leadRoutes from "./lead.routes.js";
import statsRoutes from "./stats.routes.js";
import botRoutes from "./bot.routes.js";
import { botEnabled } from "../config/env.js";

const router = Router();

// Railway va monitoring uchun — bazaga tegmaydi, shuning uchun doim tez
router.get("/health", (req, res) => {
  res.json({ ok: true, service: "apex-backend", bot: botEnabled });
});

router.use("/auth", authRoutes);
router.use("/leads", leadRoutes);
router.use("/stats", statsRoutes);

// Bot tokeni berilmagan bo'lsa webhook'ni umuman ulamaymiz —
// sayt API'si botsiz ham to'liq ishlayveradi.
if (botEnabled) {
  router.use("/bot", botRoutes);
}

export default router;
