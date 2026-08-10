import { Router } from "express";
import { loginSchema } from "../lib/validation.js";
import { verifyCredentials } from "../auth/password.js";
import { createSessionToken, SESSION_MAX_AGE } from "../auth/session.js";
import { requireAuth } from "../middleware/require-auth.js";
import { asyncHandler } from "../middleware/error.js";

const router = Router();

// POST /api/auth/login
// Muvaffaqiyatli bo'lsa JWT qaytaradi. Uni cookie'ga solish — frontend ishi.
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse({
      username: req.body?.username ?? "",
      password: req.body?.password ?? "",
    });

    if (!parsed.success) {
      return res.status(400).json({ ok: false, message: "Login va parolni to'liq kiriting" });
    }

    const { username, password } = parsed.data;

    const ok = await verifyCredentials(username, password);
    if (!ok) {
      // Qaysi maydon noto'g'ri ekanini aytmaymiz — xavfsizlik uchun
      return res.status(401).json({ ok: false, message: "Login yoki parol noto'g'ri" });
    }

    const token = await createSessionToken(username);

    res.json({ ok: true, token, maxAge: SESSION_MAX_AGE, username });
  })
);

// GET /api/auth/me — token hali yaroqlimi?
router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ ok: true, username: req.session.username });
  })
);

export default router;
