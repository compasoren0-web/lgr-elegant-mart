import { Link } from "@tanstack/react-router";
import { Headphones, Instagram, Send, ShieldCheck, Truck } from "lucide-react";
import { categories } from "@/data/catalog";

const trust = [
  { icon: Truck, title: "ارسال سریع", text: "قزوین یک روز کاری (رایگان)\nتهران و کرج 24 ساعته کاری (رایگان)\nمابقی شهرها در اسرع وقت" },
  { icon: ShieldCheck, title: "ضمانت اصالت کالا", text: "گارانتی کالا" },
  
  { icon: Headphones, title: "پشتیبانی روزهای کاری هفته مستمر", text: "مشاوره تخصصی خرید کالا" },
];

export function Footer() {
  return (
    <footer className="mt-10 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-2 gap-4 border-b border-border py-8 lg:grid-cols-3">
          {trust.map((t) => (
            <div key={t.title} className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                <t.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{t.title}</p>
                <p className="truncate text-xs text-muted-foreground">{t.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-8 py-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="text-xl font-black text-brand">Lashgari Group</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              فروشگاه اینترنتی گروه لشگری؛ عرضه‌کننده لوازم خانگی، کالای خواب، مواد غذایی، پلاستیک، لوازم‌التحریر و پوشاک
              با تضمین اصالت و قیمت منصفانه.
            </p>
            <div className="mt-4 flex gap-2">
              <span
                aria-label="اینستاگرام"
                className="grid size-10 place-items-center rounded-xl bg-secondary text-muted-foreground"
              >
                <Instagram className="size-4" />
              </span>
              <span
                aria-label="تلگرام"
                className="grid size-10 place-items-center rounded-xl bg-secondary text-muted-foreground"
              >
                <Send className="size-4" />
              </span>
              <span
                aria-label="واتساپ"
                className="grid size-10 place-items-center rounded-xl bg-secondary text-muted-foreground"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
                  <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.94.53 3.75 1.46 5.3L2 22l4.98-1.6a9.85 9.85 0 0 0 5.06 1.4h.01c5.43 0 9.84-4.4 9.84-9.84C21.89 6.4 17.48 2 12.04 2Zm5.72 13.9c-.24.68-1.4 1.3-1.93 1.35-.53.05-1.02.24-3.45-.72-2.93-1.16-4.77-4.2-4.92-4.4-.14-.2-1.16-1.55-1.16-2.96 0-1.4.73-2.09 1-2.38.24-.27.53-.34.72-.34l.53.01c.17 0 .4-.06.62.48.24.58.8 1.98.87 2.12.07.15.12.32.02.51-.1.2-.34.5-.51.68-.17.19-.25.27-.13.53.12.24.55.94 1.18 1.52.8.75 1.48 1 1.72 1.12.24.12.38.1.53-.06.14-.17.6-.7.77-.94.17-.24.34-.2.56-.12.24.08 1.5.7 1.76.83.26.12.43.19.5.29.06.1.06.6-.18 1.27Z" />
                </svg>
              </span>
              <span
                aria-label="روبیکا"
                className="grid size-10 place-items-center rounded-xl bg-secondary text-xs font-black text-muted-foreground"
              >
                Ru
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="mb-3 text-sm font-bold">دسته‌بندی‌ها</p>
            <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link to="/category/$slug" params={{ slug: c.slug }} className="hover:text-brand">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-sm font-bold">راهنمای خرید</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/blog" className="hover:text-brand">
                  مجله گروه لشگری
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-brand">
                  سبد خرید و پرداخت
                </Link>
              </li>
              <li>شرایط ارسال و مرجوعی</li>
              <li>تماس با ما: ۰۹۳۳۰۳۰۳۸۸۲</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© تمامی حقوق این سایت برای گروه لشگری (lashgarigroup.ir) محفوظ است.</p>
          <p>پرداخت امن با درگاه‌های زرین‌پال، آیدی‌پی و نکست‌پی</p>
        </div>
      </div>
    </footer>
  );
}