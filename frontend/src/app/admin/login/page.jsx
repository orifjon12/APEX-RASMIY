import LoginForm from "@/components/LoginForm";
import { site } from "@/lib/site";

export const metadata = {
  title: "Kirish",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }) {
  // Next.js 15 da searchParams — Promise
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-2xl font-bold text-brand-900">{site.name}</p>
          <p className="mt-1 text-sm text-slate-500">Admin panel</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <LoginForm next={params?.next || ""} />
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Faqat administrator uchun. Kirish ma'lumotlari .env faylida saqlanadi.
        </p>
      </div>
    </main>
  );
}
