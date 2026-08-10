// Hero yonidagi "dastur ko'rinishi" maketi.
// Bu rasm emas — oddiy div'lardan yig'ilgan, shuning uchun tez yuklanadi
// va istalgan ekranda tiniq ko'rinadi.

// Kichik ustunli diagramma uchun qiymatlar (foizda)
const bars = [38, 52, 44, 68, 60, 82, 71];
const days = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

const products = [
  { name: "Coca-Cola 1.5L", qty: "24 dona", sum: "312 000" },
  { name: "Non (oq)", qty: "58 dona", sum: "174 000" },
  { name: "Sut 1L", qty: "31 dona", sum: "279 000" },
];

export default function AppPreview() {
  return (
    <div className="relative" aria-hidden="true">
      {/* Orqadagi yorug'lik */}
      <div className="absolute -inset-6 rounded-[2rem] bg-brand-500/20 blur-3xl" />

      <div className="relative rounded-2xl border border-white/15 bg-white/[0.07] p-2 shadow-2xl backdrop-blur">
        <div className="overflow-hidden rounded-xl bg-white shadow-lg">
          {/* Oyna sarlavhasi */}
          <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-3 text-xs font-medium text-slate-400">Kassa — bugungi hisobot</span>
          </div>

          <div className="space-y-4 p-4">
            {/* Yuqoridagi ko'rsatkichlar */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-brand-50 p-3">
                <p className="text-[11px] font-medium text-brand-700">Tushum</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-brand-900">4.2 mln</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="text-[11px] font-medium text-emerald-700">Foyda</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-emerald-900">890 ming</p>
              </div>
              <div className="rounded-lg bg-slate-100 p-3">
                <p className="text-[11px] font-medium text-slate-600">Cheklar</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-slate-900">137</p>
              </div>
            </div>

            {/* Haftalik diagramma */}
            <div className="rounded-lg border border-slate-100 p-3">
              <div className="mb-2 flex items-baseline justify-between">
                <p className="text-xs font-semibold text-slate-700">Haftalik savdo</p>
                <p className="text-[11px] font-medium text-emerald-600">+18%</p>
              </div>

              {/* Ustunlar va sarlavhalar alohida qatorda — shunda foizli
                  balandlik to'g'ri hisoblanadi */}
              <div className="flex h-20 items-end gap-1.5">
                {bars.map((h, i) => (
                  <div
                    key={days[i]}
                    className={`flex-1 rounded-t ${
                      i === bars.length - 2 ? "bg-brand-600" : "bg-brand-200"
                    }`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              <div className="mt-1.5 flex gap-1.5">
                {days.map((d) => (
                  <span key={d} className="flex-1 text-center text-[9px] text-slate-400">
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Ko'p sotilgan mahsulotlar */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700">Ko'p sotilgani</p>

              {products.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-800">{p.name}</p>
                    <p className="text-[10px] text-slate-400">{p.qty}</p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold tabular-nums text-slate-700">
                    {p.sum}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Yon tomondagi kichik bildirishnoma */}
      <div className="absolute -bottom-7 -left-8 hidden items-center gap-2.5 rounded-xl border border-white/15 bg-slate-900/90 px-3.5 py-2.5 shadow-xl backdrop-blur lg:flex">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400/20">
          <svg
            className="h-4 w-4 text-amber-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        </span>
        <div>
          <p className="text-[11px] font-medium text-white">Sut 1L tugayapti</p>
          <p className="text-[10px] text-slate-400">omborda 4 dona qoldi</p>
        </div>
      </div>
    </div>
  );
}
