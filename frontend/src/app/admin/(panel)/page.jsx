import Link from "next/link";
import { Suspense } from "react";
import { apiGetSafe } from "@/lib/server-api";
import { formatDate, storeTypeLabel } from "@/lib/labels";
import { displayPhone } from "@/lib/phone";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import LeadFilters from "@/components/LeadFilters";
import Pagination from "@/components/Pagination";
import LoadFailed from "@/components/LoadFailed";

export const metadata = {
  title: "Zayavkalar",
};

// Har safar yangi ma'lumot kerak — keshlamaymiz
export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }) {
  // Next.js 15 da searchParams — Promise
  const sp = await searchParams;

  const q = (sp?.q || "").trim();
  const status = sp?.status || "";
  const sort = sp?.sort === "asc" ? "asc" : "desc";
  const page = Math.max(1, parseInt(sp?.page || "1", 10) || 1);

  // Filtrni backend'ga uzatamiz — qidiruv va sahifalash o'sha yerda bajariladi
  const query = new URLSearchParams({ q, status, sort, page: String(page) });

  // Ikkala so'rov bir vaqtda ketadi — ketma-ket kutib o'tirmaymiz
  const [statsRes, listRes] = await Promise.all([
    apiGetSafe("/api/stats"),
    apiGetSafe(`/api/leads?${query}`),
  ]);

  const header = (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Zayavkalar</h1>
      <p className="mt-1 text-sm text-slate-500">Mijozlardan kelgan arizalar ro'yxati</p>
    </div>
  );

  // Backend javob bermadi — oq ekran o'rniga tushunarli xabar
  if (statsRes.error || listRes.error) {
    return (
      <div className="space-y-6">
        {header}
        <LoadFailed message={statsRes.error || listRes.error} />
      </div>
    );
  }

  const stats = statsRes.data.stats;
  const { leads, total, totalPages, perPage } = listRes.data;

  return (
    <div className="space-y-6">
      {header}

      {/* Statistika */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Bugun" value={stats.today} accent={stats.today > 0} />
        <StatCard label="Shu hafta" value={stats.week} hint="Dushanbadan boshlab" />
        <StatCard label="Umumiy" value={stats.total} />
        <StatCard
          label="Konversiya"
          value={`${stats.conversion}%`}
          hint={`${stats.won} ta sotildi`}
        />
      </div>

      {/* Filtr va qidiruv */}
      <Suspense fallback={<div className="h-10" />}>
        <LeadFilters />
      </Suspense>

      {/* Jadval */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {leads.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="text-slate-500">
              {q || status ? "Bu shartlarga mos zayavka topilmadi" : "Hozircha zayavka yo'q"}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Sana
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Ism
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Telefon
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Do'kon turi
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      <span className="sr-only">Ochish</span>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {leads.map((lead) => {
                    const isNew = lead.status === "NEW";

                    return (
                      <tr
                        key={lead.id}
                        className={`transition hover:bg-slate-50 ${isNew ? "bg-brand-50/50" : ""}`}
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                          <div className="flex items-center gap-2">
                            {/* Yangi zayavkalar ko'k nuqta bilan ajralib turadi */}
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                isNew ? "bg-brand-600" : "bg-transparent"
                              }`}
                              aria-hidden="true"
                            />
                            {formatDate(lead.createdAt)}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <div className={`text-slate-900 ${isNew ? "font-semibold" : ""}`}>
                            {lead.fullName}
                          </div>
                          {lead.storeName && (
                            <div className="text-xs text-slate-400">{lead.storeName}</div>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          <a
                            href={`tel:${lead.phone}`}
                            className="text-brand-700 hover:underline"
                          >
                            {displayPhone(lead.phone)}
                          </a>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {storeTypeLabel(lead.storeType)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          <StatusBadge status={lead.status} />
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <Link
                            href={`/admin/${lead.id}`}
                            className="font-medium text-brand-700 hover:underline"
                          >
                            Ochish
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              perPage={perPage}
              params={{ q, status, sort: sort === "asc" ? "asc" : "" }}
            />
          </>
        )}
      </div>
    </div>
  );
}
