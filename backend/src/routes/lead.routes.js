import { Router } from "express";
import {
  leadSchema,
  statusSchema,
  noteSchema,
  leadQuerySchema,
  fieldErrors,
} from "../lib/validation.js";
import {
  createLead,
  listLeads,
  getLead,
  updateLeadStatus,
  updateLeadNote,
} from "../services/lead.service.js";
import { getClientIp } from "../middleware/rate-limit.js";
import { requireAuth } from "../middleware/require-auth.js";
import { asyncHandler } from "../middleware/error.js";

const router = Router();

// ---------- OMMAVIY ----------

// POST /api/leads — saytdagi formadan yangi zayavka
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = req.body || {};

    const raw = {
      fullName: body.fullName ?? "",
      phone: body.phone ?? "",
      storeName: body.storeName ?? "",
      storeType: body.storeType ?? "",
      comment: body.comment ?? "",
      website: body.website ?? "", // honeypot
    };

    // Honeypot: bu maydonni faqat bot to'ldiradi.
    // Botga "muvaffaqiyat" ko'rsatamiz, lekin hech narsa saqlamaymiz.
    if (raw.website) {
      console.warn("[lead] honeypot ishga tushdi — bot deb hisoblandi");
      return res.json({ ok: true });
    }

    const parsed = leadSchema.safeParse(raw);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, errors: fieldErrors(parsed.error) });
    }

    const result = await createLead(parsed.data, getClientIp(req));

    if (!result.ok) {
      return res.status(result.status || 400).json({ ok: false, message: result.message });
    }

    res.status(201).json({ ok: true });
  })
);

// ---------- ADMIN (token talab qilinadi) ----------

// GET /api/leads?q=&status=&sort=&page=
router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    // Sxema noto'g'ri qiymatlarni o'zi xavfsiz standartga keltiradi
    const query = leadQuerySchema.parse({
      q: req.query.q ?? "",
      status: req.query.status ?? "",
      sort: req.query.sort ?? "desc",
      page: req.query.page ?? "1",
    });

    const result = await listLeads(query);

    res.json({ ok: true, ...result });
  })
);

// GET /api/leads/:id
router.get(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const lead = await getLead(req.params.id);

    if (!lead) {
      return res.status(404).json({ ok: false, message: "Zayavka topilmadi" });
    }

    res.json({ ok: true, lead });
  })
);

// PATCH /api/leads/:id/status
router.patch(
  "/:id/status",
  requireAuth,
  asyncHandler(async (req, res) => {
    const parsed = statusSchema.safeParse({ status: req.body?.status ?? "" });

    if (!parsed.success) {
      return res.status(400).json({ ok: false, message: "Noto'g'ri ma'lumot" });
    }

    const result = await updateLeadStatus(req.params.id, parsed.data.status);

    res.status(result.ok ? 200 : result.status || 400).json({
      ok: result.ok,
      message: result.message,
    });
  })
);

// PATCH /api/leads/:id/note
router.patch(
  "/:id/note",
  requireAuth,
  asyncHandler(async (req, res) => {
    const parsed = noteSchema.safeParse({ note: req.body?.note ?? "" });

    if (!parsed.success) {
      return res.status(400).json({
        ok: false,
        message: parsed.error.issues[0]?.message || "Noto'g'ri ma'lumot",
      });
    }

    const result = await updateLeadNote(req.params.id, parsed.data.note);

    res.status(result.ok ? 200 : result.status || 400).json({
      ok: result.ok,
      message: result.message,
    });
  })
);

export default router;
