import Link from "next/link";
import { ArrowRight, getIcon } from "./icons";

// Mega-menyu ichidagi bitta havola (ikonka + matn)
function MegaItem({ item }) {
  const Icon = getIcon(item.icon);

  return (
    <li>
      <Link
        href={item.href}
        role="menuitem"
        className="group flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-slate-50 focus-visible:bg-slate-50"
      >
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-brand-900 group-hover:text-white">
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
        </span>

        <span className="min-w-0">
          <span className="block text-sm font-medium text-slate-900">{item.label}</span>
          {item.description && (
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">
              {item.description}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}

// O'ng tomondagi karta. Uch xil ko'rinishi bor (product / story / gallery),
// mazmuni nav-config.js dagi `panel` dan keladi.
function SidePanel({ panel }) {
  return (
    <div className="flex h-full flex-col justify-between rounded-xl bg-slate-50 p-5">
      <div>
        {/* Vizual qism — hozircha oddiy maket.
            Haqiqiy rasm qo'shmoqchi bo'lsangiz shu blokni <Image /> bilan almashtiring. */}
        <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-lg bg-slate-950">
          <div className="absolute inset-0 opacity-70" aria-hidden="true">
            <div className="absolute -left-6 -top-6 h-28 w-28 rounded-full bg-brand-600/40 blur-2xl" />
            <div className="absolute -bottom-8 right-0 h-32 w-32 rounded-full bg-brand-400/25 blur-2xl" />
          </div>

          {panel.kind === "gallery" ? (
            // Galereya: to'rtta kichik katak
            <div className="absolute inset-0 grid grid-cols-2 gap-1.5 p-3" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded bg-white/10 ring-1 ring-inset ring-white/10" />
              ))}
            </div>
          ) : (
            // Mahsulot / hikoya: soddalashtirilgan ekran maketi
            <div className="absolute inset-0 flex flex-col gap-1.5 p-3" aria-hidden="true">
              <div className="h-2 w-1/3 rounded bg-white/25" />
              <div className="flex-1 rounded bg-white/10 ring-1 ring-inset ring-white/10" />
              <div className="flex gap-1.5">
                <div className="h-6 flex-1 rounded bg-white/10" />
                <div className="h-6 flex-1 rounded bg-white/10" />
                <div className="h-6 flex-1 rounded bg-brand-500/60" />
              </div>
            </div>
          )}
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          {panel.eyebrow}
        </p>
        <p className="mt-1.5 text-sm font-semibold leading-snug text-slate-900">{panel.title}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{panel.text}</p>
      </div>

      <Link
        href={panel.href}
        role="menuitem"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:gap-2.5 hover:text-brand-900"
      >
        {panel.linkLabel}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

// Bitta mega-menyuning to'liq ichki qismi.
// Holat saqlamaydi — faqat nav-config.js dagi ma'lumotni chizadi.
export default function MegaPanel({ item }) {
  const hasPanel = Boolean(item.panel);

  // Ustunlar soni Tailwind'ga statik sinf sifatida kerak
  // (dinamik `grid-cols-${n}` ishlamaydi — build vaqtida topilmaydi).
  const colClass = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" };

  return (
    <div className={`grid gap-6 p-6 ${hasPanel ? "lg:grid-cols-[1fr_240px]" : "grid-cols-1"}`}>
      <div className={`grid gap-6 ${item.groups.length > 1 ? "sm:grid-cols-[3fr_1fr]" : ""}`}>
        {item.groups.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {group.title}
            </p>

            <ul className={`grid gap-0.5 ${colClass[group.columns] || "grid-cols-1"}`}>
              {group.items.map((sub) => (
                <MegaItem key={sub.href + sub.label} item={sub} />
              ))}
            </ul>
          </div>
        ))}
      </div>

      {hasPanel && <SidePanel panel={item.panel} />}
    </div>
  );
}
