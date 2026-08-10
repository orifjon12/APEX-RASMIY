import { site } from "@/lib/site";
import AppPreview from "./AppPreview";

// Sahifaning yuqori qismi: mahsulot nomi, tavsif, asosiy tugma va dastur maketi
export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-slate-950">
      {/* Fon: nozik to'r va rangli yorug'liklar */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 grid-pattern" />
        <div className="absolute -top-40 left-1/4 h-[32rem] w-[32rem] rounded-full bg-brand-600/25 blur-[110px]" />
        <div className="absolute -right-20 top-20 h-96 w-96 rounded-full bg-brand-500/15 blur-[100px]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-white" />
      </div>

      {/* Navbar endi sticky va alohida turadi — shuning uchun yuqoridagi
          bo'sh joy avvalgidan kichikroq */}
      <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-20 lg:pb-32 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          {/* Chap tomon: matn */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 text-sm font-medium text-brand-100 ring-1 ring-inset ring-white/15">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              O'zbekistondagi do'konlar uchun
            </span>

            <h1 className="mt-7 text-4xl font-bold leading-[1.1] text-white sm:text-5xl lg:text-6xl">
              Do'koningizni{" "}
              <span className="bg-gradient-to-r from-brand-300 to-brand-400 bg-clip-text text-transparent">
                bitta dasturdan
              </span>{" "}
              boshqaring
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300 sm:text-xl">
              {site.name} — sotuv, ombor, narx yorliqlari va hisobotlar bir joyda. Qog'oz daftarni
              unuting: qoldiq va foydani real vaqtda ko'ring.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#zayavka" className="btn-light">
                Zayavka qoldirish
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </a>

              <a href={`tel:${site.phoneRaw}`} className="btn-ghost">
                <svg
                  className="h-5 w-5"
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
                {site.phone}
              </a>
            </div>

            {/* Ishonch ko'rsatkichlari */}
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-8">
              {[
                { label: "O'rnatish", value: "1 kun" },
                { label: "Qo'llab-quvvatlash", value: "24/7" },
                { label: "Sinov muddati", value: "Bepul" },
              ].map((item) => (
                <div key={item.label}>
                  <dd className="text-2xl font-bold text-white sm:text-3xl">{item.value}</dd>
                  <dt className="mt-1 text-xs text-slate-400 sm:text-sm">{item.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          {/* O'ng tomon: dastur maketi */}
          <div className="lg:pl-4">
            <AppPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
