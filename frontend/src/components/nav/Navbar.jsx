import Link from "next/link";
import { nav, navCta } from "@/lib/nav-config";
import { site } from "@/lib/site";
import NavShell from "./NavShell";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";

// Navbar — server komponent. Menyu ma'lumotini nav-config.js dan o'qib,
// interaktiv qismlarga (NavShell, DesktopNav, MobileNav) uzatadi.
export default function Navbar() {
  return (
    <NavShell>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logotip */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-900">
            <svg
              className="h-5 w-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 19L12 5l8 14M8.5 15h7" />
            </svg>
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">{site.name}</span>
        </Link>

        {/* O'rtadagi menyu (faqat katta ekranda) */}
        <nav aria-label="Asosiy menyu">
          <DesktopNav nav={nav} />
        </nav>

        {/* O'ng tomon */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={navCta.href}
            className="hidden rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800 lg:inline-flex"
          >
            {navCta.label}
          </Link>

          <MobileNav nav={nav} cta={navCta} />
        </div>
      </div>
    </NavShell>
  );
}
