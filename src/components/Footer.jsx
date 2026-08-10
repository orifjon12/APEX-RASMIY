import { site, telegramLink } from "@/lib/site";

// Sahifa pastki qismi: kontaktlar
export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-slate-950 text-slate-300">
      <div className="pointer-events-none absolute -top-32 left-1/3 h-72 w-72 rounded-full bg-brand-600/15 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brend */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/15">
                <svg
                  className="h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                  />
                </svg>
              </span>
              <span className="text-lg font-semibold text-white">{site.name}</span>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {site.tagline}. Sotuv, ombor va hisobotlarni bitta joydan boshqaring —
              do'koningizni raqamlashtiring.
            </p>

            <a href="#zayavka" className="btn-primary mt-6 py-3 text-sm">
              Zayavka qoldirish
            </a>
          </div>

          {/* Kontaktlar */}
          <div>
            <p className="text-sm font-semibold text-white">Bog'lanish</p>

            <ul className="mt-4 space-y-3 text-sm">
              {/* Barcha raqamlar site.js dagi massivdan keladi */}
              {site.phones.map((item, index) => (
                <li key={item.raw}>
                  <a
                    href={`tel:${item.raw}`}
                    className="group inline-flex items-center gap-2.5 text-slate-400 transition hover:text-white"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 transition group-hover:bg-white/10">
                      {/* Ikonkani faqat birinchi raqam yonida ko'rsatamiz —
                          qolganlari tekislanib, ro'yxat toza ko'rinadi */}
                      {index === 0 ? (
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
                      ) : (
                        <span className="h-1 w-1 rounded-full bg-current opacity-50" />
                      )}
                    </span>
                    {item.display}
                  </a>
                </li>
              ))}

              <li>
                <a
                  href={telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 text-slate-400 transition hover:text-white"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 transition group-hover:bg-white/10">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                    </svg>
                  </span>
                  @{site.telegram}
                </a>
              </li>

              <li className="flex items-start gap-2.5 text-slate-400">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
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
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                </span>
                <span className="pt-1.5">{site.address}</span>
              </li>
            </ul>
          </div>

          {/* Ish vaqti */}
          <div>
            <p className="text-sm font-semibold text-white">Ish vaqti</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li className="flex justify-between gap-4">
                <span>Du – Sh</span>
                <span className="text-slate-300">9:00 – 18:00</span>
              </li>
              <li className="flex justify-between gap-4">
                <span>Yakshanba</span>
                <span className="text-slate-500">dam olish</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-sm text-slate-500">
          © {new Date().getFullYear()} {site.name}. Barcha huquqlar himoyalangan.
        </div>
      </div>
    </footer>
  );
}
