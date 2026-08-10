import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGetSafe } from "@/lib/server-api";
import { formatDate, storeTypeLabel } from "@/lib/labels";
import { displayPhone } from "@/lib/phone";
import { telegramLink } from "@/lib/site";
import StatusBadge from "@/components/StatusBadge";
import StatusSelect from "@/components/StatusSelect";
import NoteEditor from "@/components/NoteEditor";
import LoadFailed from "@/components/LoadFailed";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Zayavka",
};

// Ma'lumot qatori
function Row({ label, children }) {
  return (
    <div className="grid gap-1 border-b border-slate-100 py-3 last:border-0 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-slate-900 sm:col-span-2">{children}</dd>
    </div>
  );
}

export default async function LeadPage({ params }) {
  // Next.js 15 da params — Promise
  const { id } = await params;

  const { data, error } = await apiGetSafe(`/api/leads/${encodeURIComponent(id)}`, {
    allowMissing: true,
  });

  // Backend javob bermadi — oq ekran o'rniga tushunarli xabar
  if (error) return <LoadFailed message={error} retryHref={`/admin/${id}`} />;

  if (!data) notFound();

  const lead = data.lead;

  return (
    <div className="space-y-6">
      {/* Orqaga */}
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-900"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Zayavkalar ro'yxati
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-slate-900">{lead.fullName}</h1>
        <StatusBadge status={lead.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chap ustun: ma'lumotlar */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
              Ma'lumotlar
            </h2>

            <dl>
              <Row label="Ism-familiya">{lead.fullName}</Row>

              <Row label="Telefon">
                <a
                  href={`tel:${lead.phone}`}
                  className="font-medium text-brand-700 hover:underline"
                >
                  {displayPhone(lead.phone)}
                </a>
              </Row>

              <Row label="Do'kon nomi">
                {lead.storeName || <span className="text-slate-400">—</span>}
              </Row>

              <Row label="Do'kon turi">{storeTypeLabel(lead.storeType)}</Row>

              <Row label="Izoh">
                {lead.comment ? (
                  <p className="whitespace-pre-wrap">{lead.comment}</p>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </Row>

              <Row label="Kelgan vaqti">{formatDate(lead.createdAt)}</Row>

              <Row label="Oxirgi o'zgarish">{formatDate(lead.updatedAt)}</Row>

              <Row label="IP manzil">
                <span className="font-mono text-sm text-slate-500">{lead.ipAddress || "—"}</span>
              </Row>
            </dl>
          </div>

          {/* Ichki eslatma */}
          <div className="card">
            <NoteEditor id={lead.id} initialNote={lead.note} />
          </div>
        </div>

        {/* O'ng ustun: amallar */}
        <div className="space-y-6">
          <div className="card">
            <StatusSelect id={lead.id} current={lead.status} />
          </div>

          <div className="card space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Bog'lanish
            </h2>

            <a href={`tel:${lead.phone}`} className="btn-primary w-full py-2.5 text-sm">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293a.75.75 0 01-.86.27 12.035 12.035 0 01-6.586-6.586.75.75 0 01.27-.86l1.293-.97c.363-.271.527-.734.417-1.173L6.862 3.102A1.125 1.125 0 005.77 2.25H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                />
              </svg>
              Qo'ng'iroq qilish
            </a>

            {/* Telegramda yozish: raqam bo'yicha ochiladi (t.me/+998...) */}
            <a
              href={`https://t.me/${lead.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full py-2.5"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
              Telegramda yozish
            </a>

            <p className="text-xs text-slate-400">
              Telegram raqam bo'yicha ochiladi. Ishlamasa, raqamni nusxalab{" "}
              <a
                href={telegramLink}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Telegram
              </a>{" "}
              qidiruvidan toping.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
