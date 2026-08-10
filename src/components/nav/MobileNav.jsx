"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown } from "lucide-react";
import { getIcon } from "./icons";

// Mobil menyu: hamburger tugmasi + to'liq ekranli accordion.
// Mega-menyu bu yerda ishlatilmaydi — kichik ekranda u qulay emas.
export default function MobileNav({ nav, cta }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openSection, setOpenSection] = useState(null);
  const pathname = usePathname();

  // Sahifa almashsa menyu yopilsin
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Menyu ochiq turganda orqa fon aylanmasin
  useEffect(() => {
    if (!isOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e) {
      if (e.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls="mobile-menu"
        aria-label="Menyuni ochish"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
      >
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      {isOpen && (
        <div id="mobile-menu" className="fixed inset-0 z-50 flex flex-col bg-white">
          {/* Yuqori qator */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
            <span className="text-lg font-bold text-brand-900">APEX</span>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Menyuni yopish"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Bo'limlar */}
          <nav className="flex-1 overflow-y-auto px-4 py-2" aria-label="Asosiy menyu">
            <ul className="divide-y divide-slate-100">
              {nav.map((item) => {
                // Oddiy havola
                if (item.type === "link") {
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        className="block py-4 text-base font-medium text-slate-900"
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                }

                const isSectionOpen = openSection === item.id;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenSection(isSectionOpen ? null : item.id)}
                      aria-expanded={isSectionOpen}
                      className="flex w-full items-center justify-between py-4 text-left text-base font-medium text-slate-900"
                    >
                      {item.label}
                      <ChevronDown
                        className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${
                          isSectionOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isSectionOpen && (
                      <div className="animate-mega pb-3">
                        {item.groups.map((group) => (
                          <div key={group.title} className="mb-3 last:mb-0">
                            <p className="mb-1 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                              {group.title}
                            </p>

                            <ul>
                              {group.items.map((sub) => {
                                const Icon = getIcon(sub.icon);

                                return (
                                  <li key={sub.href + sub.label}>
                                    <Link
                                      href={sub.href}
                                      className="flex items-center gap-3 rounded-lg px-1 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
                                    >
                                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                                        <Icon
                                          className="h-4 w-4"
                                          strokeWidth={1.9}
                                          aria-hidden="true"
                                        />
                                      </span>
                                      {sub.label}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Pastdagi tugma — to'liq kenglikda */}
          <div className="border-t border-slate-100 p-4">
            <Link href={cta.href} className="btn-primary w-full">
              {cta.label}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
