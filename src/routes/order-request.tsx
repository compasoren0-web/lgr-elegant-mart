import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Clock3, PackagePlus, Send } from "lucide-react";
import { absUrl } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/order-request")({
  head: () => ({
    meta: [
      { title: "محصول سفارشی | گروه لشگری" },
      {
        name: "description",
        content:
          "مشخصات کالای مورد نظر خود را ثبت کنید تا کارشناسان گروه لشگری امکان تهیه و قیمت آن را به شما اعلام کنند.",
      },
      { property: "og:title", content: "محصول سفارشی | گروه لشگری" },
      {
        property: "og:description",
        content: "درخواست تهیه کالای دلخواه از فروشگاه چند منظوره گروه لشگری.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/order-request") },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: absUrl("/order-request") }],
  }),
  component: OrderRequestPage,
});

const PHONE_INTL = "989330303882";
const PHONE_LOCAL = "09330303882";

const socials = [
  {
    name: "اینستاگرام",
    href: "https://www.instagram.com/lashgari.shop/",
    className: "bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
        <path d="M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.96.24 2.65.51.71.28 1.31.65 1.9 1.24.59.59.96 1.19 1.24 1.9.27.69.46 1.48.51 2.65.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.24 1.96-.51 2.65-.28.71-.65 1.31-1.24 1.9-.59.59-1.19.96-1.9 1.24-.69.27-1.48.46-2.65.51-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.96-.24-2.65-.51a5.14 5.14 0 0 1-1.9-1.24 5.14 5.14 0 0 1-1.24-1.9c-.27-.69-.46-1.48-.51-2.65C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.24-1.96.51-2.65.28-.71.65-1.31 1.24-1.9.59-.59 1.19-.96 1.9-1.24.69-.27 1.48-.46 2.65-.51C8.42 2.21 8.8 2.2 12 2.2Zm0 5.1a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 1.8a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8Zm5.05-2.4a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z" />
      </svg>
    ),
  },
  {
    name: "واتساپ",
    href: `https://wa.me/${PHONE_INTL}`,
    className: "bg-[#25D366] text-white",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
        <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.94.53 3.75 1.46 5.3L2 22l4.98-1.6a9.85 9.85 0 0 0 5.06 1.4h.01c5.43 0 9.84-4.4 9.84-9.84C21.89 6.4 17.48 2 12.04 2Zm5.72 13.9c-.24.68-1.4 1.3-1.93 1.35-.53.05-1.02.24-3.45-.72-2.93-1.16-4.77-4.2-4.92-4.4-.14-.2-1.16-1.55-1.16-2.96 0-1.4.73-2.09 1-2.38.24-.27.53-.34.72-.34l.53.01c.17 0 .4-.06.62.48.24.58.8 1.98.87 2.12.07.15.12.32.02.51-.1.2-.34.5-.51.68-.17.19-.25.27-.13.53.12.24.55.94 1.18 1.52.8.75 1.48 1 1.72 1.12.24.12.38.1.53-.06.14-.17.6-.7.77-.94.17-.24.34-.2.56-.12.24.08 1.5.7 1.76.83.26.12.43.19.5.29.06.1.06.6-.18 1.27Z" />
      </svg>
    ),
  },
  {
    name: "تلگرام",
    href: `https://t.me/+${PHONE_INTL}`,
    className: "bg-[#229ED9] text-white",
    icon: <Send className="size-5" />,
  },
  {
    name: "روبیکا",
    href: `https://rubika.ir/${PHONE_LOCAL}`,
    className: "bg-[#8B2FC9] text-white",
    icon: <span className="text-sm font-black">Ru</span>,
  },
  {
    name: "بله",
    href: `https://web.bale.ai/#/${PHONE_INTL}`,
    className: "bg-[#04A78D] text-white",
    icon: <span className="text-sm font-black">بله</span>,
  },
  {
    name: "ایتا",
    href: `https://eitaa.com/+${PHONE_INTL}`,
    className: "bg-[#FF6B00] text-white",
    icon: <span className="text-sm font-black">ایتا</span>,
  },
];

type TrackedRequest = { id: string; product: string; createdAt: number };
const STORAGE_KEY = "lgr-order-requests";
const RESPONSE_HOURS = 24;

const makeId = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `LGR-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
};

const faTime = (ts: number) =>
  new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(ts),
  );

function OrderRequestPage() {
  const [tracked, setTracked] = useState<TrackedRequest[]>([]);
  useEffect(() => {
    try {
      setTracked(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
    } catch {
      setTracked([]);
    }
  }, []);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    product: "",
    brand: "",
    qty: "",
    details: "",
  });
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const message = [
    "درخواست تهیه کالا — گروه لشگری",
    `نام: ${form.name}`,
    `شماره تماس: ${form.phone}`,
    `کالا: ${form.product}`,
    form.brand && `برند / مدل: ${form.brand}`,
    form.qty && `تعداد: ${form.qty}`,
    form.details && `توضیحات: ${form.details}`,
  ]
    .filter(Boolean)
    .join("\n");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.product.trim() || submitting) return;
    const id = makeId();
    const popup = window.open("about:blank", "_blank");
    setSubmitting(true);
    setSubmitError("");
    const { error } = await (supabase as any).from("custom_requests").insert({
      reference_code: id,
      customer_name: form.name.trim(),
      phone: form.phone.trim(),
      product_title: form.product.trim(),
      description: [form.brand && `برند/مدل: ${form.brand}`, form.qty && `تعداد: ${form.qty}`, form.details].filter(Boolean).join("\n"),
      budget_rial: null,
    });
    setSubmitting(false);
    if (error) {
      popup?.close();
      setSubmitError("ثبت درخواست در سامانه انجام نشد. لطفاً دوباره تلاش کنید یا مستقیم با پشتیبانی تماس بگیرید.");
      return;
    }
    const entry: TrackedRequest = { id, product: form.product.trim(), createdAt: Date.now() };
    const next = [entry, ...tracked].slice(0, 20);
    setTracked(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
    setSent(true);
    const whatsappUrl = `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent(`${message}\nشناسه درخواست: ${id}`)}`;
    if (popup) popup.location.href = whatsappUrl;
    else window.location.href = whatsappUrl;
  };

  const field =
    "w-full rounded-xl border border-border bg-secondary px-3 py-2.5 text-sm outline-none focus:border-brand";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
          <PackagePlus className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-black">محصول سفارشی</h1>
          <p className="text-sm text-muted-foreground">
            مشخصات کالای مورد نظرتان را بنویسید؛ امکان تهیه و قیمت را به شما اعلام می‌کنیم.
          </p>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">نام و نام خانوادگی</span>
            <input
              required
              value={form.name}
              onChange={set("name")}
              className={field}
              placeholder="مثلاً علی رضایی"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">شماره تماس</span>
            <input
              required
              inputMode="tel"
              value={form.phone}
              onChange={set("phone")}
              className={`${field} num`}
              placeholder="۰۹۱۲۰۰۰۰۰۰۰"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">نام کالای مورد نظر</span>
            <input
              required
              value={form.product}
              onChange={set("product")}
              className={field}
              placeholder="مثلاً یخچال ساید بای ساید"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">برند یا مدل (اختیاری)</span>
            <input
              value={form.brand}
              onChange={set("brand")}
              className={field}
              placeholder="مثلاً اسنوا مدل ..."
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">تعداد (اختیاری)</span>
            <input
              value={form.qty}
              onChange={set("qty")}
              className={`${field} num`}
              placeholder="۱"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-bold">توضیحات بیشتر</span>
            <textarea
              value={form.details}
              onChange={set("details")}
              rows={4}
              className={field}
              placeholder="رنگ، اندازه، بازه قیمت مورد نظر، شهر تحویل و هر نکته دیگر…"
            />
          </label>
        </div>

        <button
          type="submit"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-brand-foreground transition-shadow hover:shadow-[var(--shadow-float)] sm:w-auto"
        >
          <ClipboardList className="size-4" />
          {submitting ? "در حال ثبت…" : "ثبت و ارسال درخواست"}
        </button>
        {submitError && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700">{submitError}</p>}

        {sent && (
          <p className="mt-4 rounded-xl bg-emerald-soft px-3 py-2.5 text-sm font-bold text-emerald">
            درخواست شما با شناسه {tracked[0]?.id} ثبت شد. پیام در واتساپ باز می‌شود؛ آن را ارسال
            کنید. پاسخ تقریباً ظرف ۲۴ ساعت کاری.
          </p>
        )}
      </form>

      {tracked.length > 0 && (
        <section id="track" className="mt-8 rounded-3xl border border-border bg-card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black">
            <Clock3 className="size-5 text-brand" />
            پیگیری درخواست‌های من
          </h2>
          <ul className="space-y-2">
            {tracked.map((r) => {
              const due = r.createdAt + RESPONSE_HOURS * 3_600_000;
              return (
                <li
                  key={r.id}
                  className="flex flex-col gap-1 rounded-xl bg-secondary px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="num font-extrabold text-brand" dir="ltr">
                      {r.id}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {r.product} — ثبت: {faTime(r.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-orange-soft px-2 py-1 text-[11px] font-bold text-orange">
                    پاسخ تا حدود {faTime(due)}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            زمان تقریبی پاسخ کارشناسان: حداکثر {RESPONSE_HOURS.toLocaleString("fa-IR")} ساعت در
            روزهای کاری. برای پیگیری، شناسه را در پیام‌رسان برای ما بفرستید.
          </p>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-black">ارتباط مستقیم با ما</h2>
        <div className="flex flex-wrap gap-2.5">
          {socials.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.name}
              title={s.name}
              className={`group flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_2px_6px_-1px_oklch(0.19_0.03_260/0.18)] ${s.className}`}
            >
              <span className="grid size-5 place-items-center">{s.icon}</span>
              {s.name}
            </a>
          ))}
        </div>
        <p className="num mt-3 text-xs text-muted-foreground">
          شماره پاسخگویی در همه پیام‌رسان‌ها: ۰۹۳۳۰۳۰۳۸۸۲
        </p>
      </section>
    </div>
  );
}
