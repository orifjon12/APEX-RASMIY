// "Qanday ishlaydi" — uch qadam
const steps = [
  {
    title: "Zayavka qoldirasiz",
    text: "Formani to'ldirasiz — ism va telefon yetarli. Mutaxassisimiz ish vaqtida qo'ng'iroq qiladi.",
  },
  {
    title: "Bepul namoyish",
    text: "Dasturni sizga ko'rsatamiz, do'koningizga mos tarifni birga tanlaymiz. Majburiyat yo'q.",
  },
  {
    title: "O'rnatamiz va o'rgatamiz",
    text: "Bir kunda o'rnatib, mahsulotlaringizni yuklaymiz va xodimlaringizni bepul o'qitamiz.",
  },
];

export default function Steps() {
  return (
    <section id="qadamlar" className="scroll-mt-8 border-y border-slate-100 bg-slate-50/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Qanday ishlaydi</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            Uch qadamda ishga tushasiz
          </h2>
        </div>

        <ol className="relative mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {/* Qadamlarni bog'lovchi chiziq (faqat keng ekranda) */}
          <div
            className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-brand-200 to-transparent sm:block"
            aria-hidden="true"
          />

          {steps.map((step, i) => (
            <li key={step.title} className="relative text-center sm:text-left">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 border-slate-50 bg-brand-900 text-lg font-bold text-white shadow-lg shadow-brand-900/20 sm:mx-0">
                {i + 1}
              </div>

              <h3 className="mt-5 text-lg font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
