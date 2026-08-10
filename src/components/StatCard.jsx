// Admin paneldagi statistika kartasi
export default function StatCard({ label, value, hint, accent = false }) {
  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 ${
        accent ? "border-brand-200 bg-brand-50" : "border-slate-200 bg-white"
      }`}
    >
      <p className="text-sm font-medium text-slate-500">{label}</p>

      <p
        className={`mt-1.5 text-3xl font-bold tabular-nums ${
          accent ? "text-brand-900" : "text-slate-900"
        }`}
      >
        {value}
      </p>

      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
