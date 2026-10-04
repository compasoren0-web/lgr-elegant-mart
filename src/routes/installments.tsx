import { createFileRoute, Link } from "@tanstack/react-router";
import { absUrl } from "@/lib/seo";
import { z } from "zod";
import { BadgeCheck, CalendarClock, FileCheck2, Phone, ShieldCheck } from "lucide-react";
import nikartImg from "@/assets/installments/nikart.png";
import retireesImg from "@/assets/installments/retirees.png";
import chequeImg from "@/assets/installments/cheque.png";

const title = "خرید اقساطی | اقساط نیکارت، بازنشستگان و بانک صادرات، چک معتبر — گروه لشگری";
const description =
  "خرید اقساطی کالا در گروه لشگری با سه روش: اقساط نیکارت، طرح بازنشستگان و بانک صادرات، و خرید با چک معتبر؛ بدون پیش‌پرداخت سنگین و با تسویه آسان.";

const plans = ["nikart", "retirees", "cheque"] as const;
type Plan = (typeof plans)[number];

export const Route = createFileRoute("/installments")({
  validateSearch: z.object({ plan: z.enum(plans).optional() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/installments") },
    ],
    links: [{ rel: "canonical", href: absUrl("/installments") }],
  }),
  component: InstallmentsPage,
});

type Section = {
  id: Plan;
  tab: string;
  heading: string;
  badge: string;
  image: string;
  intro: string;
  tone: "emerald" | "brand" | "orange";
  steps: string[];
  terms: { label: string; value: string }[];
};

const sections: Section[] = [
  {
    id: "nikart",
    tab: "اقساط نیکارت",
    heading: "اقساط نیکارت",
    badge: "۴ قسطه",
    image: nikartImg,
    tone: "emerald",
    intro:
      "با کارت اعتباری نیکارت می‌توانید خرید خود را در چهار قسط بدون چک و سفته تسویه کنید. کافی است اعتبار نیکارت فعال داشته باشید و در زمان ثبت سفارش روش پرداخت اقساطی نیکارت را انتخاب کنید.",
    steps: [
      "کالای مورد نظر را به سبد خرید اضافه کنید.",
      "در صفحه پرداخت، «اقساط نیکارت» را انتخاب کنید.",
      "با اعتبار نیکارت خود پرداخت را تایید کنید.",
      "اقساط به‌صورت ماهانه از کارت شما تسویه می‌شود.",
    ],
    terms: [
      { label: "تعداد اقساط", value: "۴ قسط ماهانه" },
      { label: "پیش‌پرداخت", value: "بدون پیش‌پرداخت" },
      { label: "مدارک", value: "فقط اعتبار فعال نیکارت" },
      { label: "سقف خرید", value: "بر اساس اعتبار کارت" },
    ],
  },
  {
    id: "retirees",
    tab: "بازنشستگان و بانک صادرات",
    heading: "بازنشستگان و بانک صادرات",
    badge: "۶ تا ۱۲ قسطه",
    image: retireesImg,
    tone: "brand",
    intro:
      "طرح ویژه بازنشستگان تامین اجتماعی و کشوری با همکاری بانک صادرات؛ خرید کالا تا ۱۲ قسط ماهانه با کسر از حقوق یا اعتبار کارت بانک صادرات، بدون ضامن.",
    steps: [
      "فیش حقوقی بازنشستگی و کارت ملی را آماده کنید.",
      "با پشتیبانی گروه لشگری تماس بگیرید تا اعتبار شما بررسی شود.",
      "قرارداد اقساطی بانک صادرات را تکمیل و امضا کنید.",
      "کالا ارسال می‌شود و اقساط ماهانه آغاز می‌گردد.",
    ],
    terms: [
      { label: "تعداد اقساط", value: "۶ تا ۱۲ قسط ماهانه" },
      { label: "شرایط", value: "بازنشستگان تامین اجتماعی و کشوری" },
      { label: "مدارک", value: "فیش حقوقی، کارت ملی، شماره شبا" },
      { label: "ضامن", value: "بدون نیاز به ضامن" },
    ],
  },
  {
    id: "cheque",
    tab: "چک معتبر",
    heading: "خرید با چک معتبر",
    badge: "تا ۶ قسطه",
    image: chequeImg,
    tone: "orange",
    intro:
      "اگر دسته‌چک صیادی معتبر دارید، می‌توانید خرید خود را با چک تا شش قسط تسویه کنید. چک‌ها به نام گروه لشگری و با تاریخ‌های ماهانه دریافت می‌شود.",
    steps: [
      "استعلام رنگ چک صیادی (سفید یا زرد) انجام می‌شود.",
      "مبلغ خرید به تعداد اقساط تقسیم می‌گردد.",
      "چک‌ها به نام گروه لشگری صادر و تحویل می‌شود.",
      "پس از تایید چک‌ها، کالا ارسال می‌گردد.",
    ],
    terms: [
      { label: "تعداد اقساط", value: "۲ تا ۶ قسط" },
      { label: "نوع چک", value: "صیادی با رنگ سفید یا زرد" },
      { label: "پیش‌پرداخت", value: "از ۲۰٪ مبلغ خرید" },
      { label: "مدارک", value: "کارت ملی و دسته‌چک صیادی" },
    ],
  },
];

const toneClasses = {
  emerald: {
    ring: "border-emerald/30",
    soft: "bg-emerald-soft",
    text: "text-emerald",
    chip: "bg-emerald text-emerald-foreground",
    active: "bg-emerald text-emerald-foreground",
  },
  brand: {
    ring: "border-brand/30",
    soft: "bg-brand-soft",
    text: "text-brand",
    chip: "bg-brand text-brand-foreground",
    active: "bg-brand text-brand-foreground",
  },
  orange: {
    ring: "border-orange/30",
    soft: "bg-orange-soft",
    text: "text-orange",
    chip: "bg-orange text-orange-foreground",
    active: "bg-orange text-orange-foreground",
  },
} as const;

function InstallmentsPage() {
  const { plan } = Route.useSearch();
  const active = plan ?? "nikart";
  const current = sections.find((s) => s.id === active) ?? sections[0]!;
  const tone = toneClasses[current.tone];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav aria-label="مسیر" className="mb-3 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-brand">
          خانه
        </Link>{" "}
        / خرید اقساطی
      </nav>

      <header className="overflow-hidden rounded-3xl gradient-brand p-5 text-primary-foreground sm:p-7">
        <h1 className="text-xl font-black sm:text-2xl">خرید اقساطی ویژه گروه لشگری</h1>
        <p className="mt-2 max-w-2xl text-xs leading-6 text-primary-foreground/85 sm:text-sm">
          سه روش پرداخت اقساطی برای خرید راحت‌تر کالاهای خانه و زندگی؛ روش مناسب خود را انتخاب کنید.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-[11px] sm:text-xs">
          <span className="flex items-center gap-1.5 rounded-full bg-card/15 px-3 py-1.5">
            <ShieldCheck className="size-4" /> بدون ضامن در طرح بازنشستگان
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-card/15 px-3 py-1.5">
            <CalendarClock className="size-4" /> اقساط ماهانه تا ۱۲ ماه
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-card/15 px-3 py-1.5">
            <BadgeCheck className="size-4" /> ضمانت اصالت کالا
          </span>
        </div>
      </header>

      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {sections.map((s) => {
          const isActive = s.id === current.id;
          return (
            <Link
              key={s.id}
              to="/installments"
              search={{ plan: s.id }}
              className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition-all ${
                isActive
                  ? `${toneClasses[s.tone].active} border-transparent shadow-[var(--shadow-card)]`
                  : "border-border bg-card text-muted-foreground hover:border-brand hover:text-brand"
              }`}
            >
              <img src={s.image} alt="" loading="lazy" className="h-6 w-9 object-contain" />
              {s.tab}
            </Link>
          );
        })}
      </div>

      <section className={`mt-4 rounded-3xl border bg-card p-5 sm:p-7 ${tone.ring}`}>
        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
          <div>
            <span
              className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold ${tone.chip}`}
            >
              {current.badge}
            </span>
            <h2 className="mt-3 text-lg font-black sm:text-xl">{current.heading}</h2>
            <p className="mt-2 text-xs leading-7 text-muted-foreground sm:text-sm">
              {current.intro}
            </p>
          </div>
          <div className={`rounded-2xl p-4 ${tone.soft}`}>
            <img
              src={current.image}
              alt={current.heading}
              loading="lazy"
              className="mx-auto h-32 object-contain"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <h3 className={`mb-3 text-sm font-extrabold ${tone.text}`}>مراحل خرید</h3>
            <ol className="space-y-2">
              {current.steps.map((step, i) => (
                <li
                  key={step}
                  className="flex items-start gap-3 rounded-xl bg-secondary px-3 py-2.5 text-xs leading-6"
                >
                  <span
                    className={`num mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${tone.chip}`}
                  >
                    {(i + 1).toLocaleString("fa-IR")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className={`mb-3 text-sm font-extrabold ${tone.text}`}>شرایط و مدارک</h3>
            <dl className="overflow-hidden rounded-xl border border-border">
              {current.terms.map((t) => (
                <div
                  key={t.label}
                  className="flex items-center justify-between gap-3 border-b border-border px-3 py-2.5 text-xs last:border-b-0"
                >
                  <dt className="text-muted-foreground">{t.label}</dt>
                  <dd className="font-bold">{t.value}</dd>
                </div>
              ))}
            </dl>
            <a
              href="tel:09330303882"
              className={`mt-3 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${tone.chip}`}
            >
              <Phone className="size-4" />
              مشاوره و ثبت درخواست: ۰۹۳۳۰۳۰۳۸۸۲
            </a>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {sections
          .filter((s) => s.id !== current.id)
          .map((s) => (
            <Link
              key={s.id}
              to="/installments"
              search={{ plan: s.id }}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-brand"
            >
              <img src={s.image} alt="" loading="lazy" className="h-10 w-14 object-contain" />
              <span className="min-w-0">
                <span className="block text-sm font-extrabold">{s.tab}</span>
                <span className={`block text-[11px] ${toneClasses[s.tone].text}`}>{s.badge}</span>
              </span>
              <FileCheck2 className="ms-auto size-4 text-muted-foreground" />
            </Link>
          ))}
      </section>
    </div>
  );
}
