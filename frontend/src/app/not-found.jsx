import Link from "next/link";

export const metadata = {
  title: "Sahifa topilmadi",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-brand-900">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-slate-900">Sahifa topilmadi</h1>
      <p className="mt-2 text-slate-500">Siz izlagan sahifa mavjud emas yoki o'chirilgan.</p>

      <Link href="/" className="btn-primary mt-8">
        Bosh sahifaga qaytish
      </Link>
    </main>
  );
}
