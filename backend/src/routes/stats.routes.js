import { Router } from "express";
import { getLeadStats } from "../services/stats.service.js";
import { requireAuth } from "../middleware/require-auth.js";
import { asyncHandler } from "../middleware/error.js";

const router = Router();

// GET /api/stats — admin paneldagi ko'rsatkichlar
router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const stats = await getLeadStats();
    res.json({ ok: true, stats });
  })
);

export default router;
