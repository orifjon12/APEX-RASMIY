import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { site } from "@/lib/site";
import { logout } from "./actions";

export const metadata = {
  robots: { index: false, follow: false },
};

// Admin panelning umumiy karkasi.
// Login sahifasi bu layout ichida emas — u (panel) guruhidan tashqarida.
export default async function PanelLayout({ children }) {
  // Middleware allaqachon tekshirgan, bu ikkinchi himoya qatlami
  const session = await requireSession();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/admin" className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-brand-900">{site.name}</span>
            <span className="text-sm text-slate-400">admin</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">{session.username}</span>

            <form action={logout}>
              <button type="submit" className="btn-secondary">
                Chiqish
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
