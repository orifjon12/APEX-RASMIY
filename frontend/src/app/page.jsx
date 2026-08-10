import Navbar from "@/components/nav/Navbar";
import Hero from "@/components/Hero";
import Steps from "@/components/Steps";
import Footer from "@/components/Footer";
import FeatureCard from "@/components/FeatureCard";
import LeadForm from "@/components/LeadForm";
import { site } from "@/lib/site";

// Landing sahifa statik generatsiya qilinadi (forma Server Action ishlatadi)
export const dynamic = "force-static";

// Ikonkalar — tashqi kutubxonasiz, oddiy SVG
const icons = {
  sales: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125L8.25 7.875l4.5 4.5L21 4.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 4.5h-5.25M21 4.5v5.25M3 19.5h18" />
    </svg>
  ),
  warehouse: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.25 7.5l-8.25-4.5-8.25 4.5v9l8.25 4.5 8.25-4.5v-9z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 12l8.25-4.5M12 12v9M12 12L3.75 7.5" />
    </svg>
  ),
  price: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.878.51 2.377-.316a20.2 20.2 0 004.99-4.99c.827-.5 1.015-1.678.316-2.377L11.16 3.66A2.25 2.25 0 009.568 3z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
    </svg>
  ),
  barcode: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 4.5v15M6.75 4.5v15M10.5 4.5v15M14.25 4.5v15M17.25 4.5v15M20.25 4.5v15"
      />
    </svg>
  ),
  reports: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 14.25v2.25M12 10.5v6M16.5 12.75v3.75"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 3.75h15a.75.75 0 01.75.75v15a.75.75 0 01-.75.75h-15a.75.75 0 01-.75-.75v-15a.75.75 0 01.75-.75z"
      />
    </svg>
  ),
  debt: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
      />
    </svg>
  ),
};

// Imkoniyatlar ro'yxati
const features = [
  {
    icon: icons.sales,
    title: "Sotuvlar hisobi",
    text: "Har bir sotuv avtomatik yoziladi. Kunlik tushum, foyda va kassa qoldig'ini bir ekranda ko'ring.",
  },
  {
    icon: icons.warehouse,
    title: "Ombor nazorati",
    text: "Qoldiq real vaqtda yangilanadi. Mahsulot tugayotganda dastur o'zi ogohlantiradi.",
  },
  {
    icon: icons.price,
    title: "Narx yorlig'i chop etish",
    text: "Bir necha bosishda narx yorliqlarini tayyorlang va oddiy printerda chop eting.",
  },
  {
    icon: icons.barcode,
    title: "Shtrix-kod",
    text: "Skaner bilan ishlaydi. Mahsulotni bir soniyada topib savatga qo'shing — xato kamayadi.",
  },
  {
    icon: icons.reports,
    title: "Hisobotlar",
    text: "Kun, hafta va oy kesimida sotuv hisoboti. Qaysi mahsulot ko'p daromad keltirayotganini biling.",
  },
  {
    icon: icons.debt,
    title: "Mijoz va qarzlar",
    text: "Nasiyaga bergan mahsulotlaringizni yozib boring. Kim qancha qarzdor — hammasi aniq.",
  },
];

// Forma yonidagi afzalliklar
const benefits = [
  "Bepul namoyish va maslahat",
  "O'rnatish va sozlash bir kunda",
  "Xodimlarni o'qitish — bepul",
  "Majburiyat yo'q, xohlasangiz rad etasiz",
];

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />

        {/* Imkoniyatlar */}
        <section id="imkoniyatlar" className="scroll-mt-8 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">Imkoniyatlar</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Do'kon uchun kerak bo'lgan hamma narsa
              </h2>
              <p className="mt-4 text-lg text-slate-600">
                {site.name} kundalik ishlarni bitta dasturga jamlaydi — alohida daftar, Excel va
                kalkulyator kerak bo'lmaydi.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <FeatureCard key={f.title} icon={f.icon} title={f.title} text={f.text} />
              ))}
            </div>
          </div>
        </section>

        {/* Qanday ishlaydi */}
        <Steps />

        {/* Zayavka formasi */}
        <section id="zayavka" className="scroll-mt-8 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="lg:sticky lg:top-12">
                <p className="eyebrow">Bepul konsultatsiya</p>

                <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                  Zayavka qoldiring
                </h2>

                <p className="mt-4 text-lg leading-relaxed text-slate-600">
                  Formani to'ldiring — mutaxassisimiz bog'lanib, dasturni bepul ko'rsatib beradi va
                  do'koningizga mos tarifni tanlashda yordam beradi.
                </p>

                <ul className="mt-8 space-y-4">
                  {benefits.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                        <svg
                          className="h-3 w-3 text-emerald-600"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      <span className="text-slate-700">{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Telefon orqali bog'lanish varianti */}
                <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-600">
                    Kutishni xohlamaysizmi? Hoziroq qo'ng'iroq qiling:
                  </p>

                  <div className="mt-2 flex flex-col gap-1">
                    {site.phones.map((item) => (
                      <a
                        key={item.raw}
                        href={`tel:${item.raw}`}
                        className="text-xl font-bold text-brand-900 hover:underline"
                      >
                        {item.display}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Forma kartasi */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/[0.06]">
                <div className="border-b border-slate-100 bg-gradient-to-r from-brand-900 to-brand-800 px-6 py-5 sm:px-8">
                  <p className="font-semibold text-white">Ma'lumotlaringizni qoldiring</p>
                  <p className="mt-0.5 text-sm text-brand-200">
                    Ish vaqtida 15 daqiqa ichida bog'lanamiz
                  </p>
                </div>

                <div className="p-6 sm:p-8">
                  <LeadForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
