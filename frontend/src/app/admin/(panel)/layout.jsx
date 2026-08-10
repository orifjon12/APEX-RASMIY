import Link from "next/link";
import { apiGetSafe } from "@/lib/server-api";
import { site } from "@/lib/site";
import LogoutButton from "@/components/LogoutButton";

export const metadata = {
  robots: { index: false, follow: false },
};

// Admin panelning umumiy karkasi.
// Login sahifasi bu layout ichida emas — u (panel) guruhidan tashqarida.
export default async function PanelLayout({ children }) {
  // Middleware faqat cookie borligini ko'radi. Tokenning haqiqiyligini
  // backend tekshiradi — 401 kelsa apiGetSafe login sahifasiga qaytaradi.
  //
  // Backend javob bermasa karkas baribir chiziladi (login/chiqish ishlaydi),
  // faqat foydalanuvchi nomi ko'rinmaydi. Xatoning o'zini sahifa ko'rsatadi.
  const { data } = await apiGetSafe("/api/auth/me");
  const username = data?.username;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/admin" className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-brand-900">{site.name}</span>
            <span className="text-sm text-slate-400">admin</span>
          </Link>

          <div className="flex items-center gap-3">
            {username && (
              <span className="hidden text-sm text-slate-500 sm:inline">{username}</span>
            )}
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
