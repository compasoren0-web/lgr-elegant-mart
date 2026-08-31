import { Link } from "@tanstack/react-router";
import { Headphones, Instagram, Send, ShieldCheck, Truck, Undo2 } from "lucide-react";
import { categories } from "@/data/catalog";

const trust = [
  { icon: Truck, title: "ارسال سریع", text: "قزوین یک روز کاری (رایگان)\nتهران و کرج 24 ساعته کاری (رایگان)\nمابقی شهرها در اسرع وقت" },
  { icon: ShieldCheck, title: "ضمانت اصالت کالا", text: "گارانتی کالا" },
  { icon: Undo2, title: "۷ روز بازگشت", text: "بدون قید و شرط" },
  { icon: Headphones, title: "پشتیبانی روزهای کاری هفته مستمر", text: "مشاوره تخصصی خرید کالا" },
];

export function Footer() {
  return (
    <footer className="mt-10 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-2 gap-4 border-b border-border py-8 lg:grid-cols-4">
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
            <p className="text-xl font-black text-brand">LGR Group</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              فروشگاه اینترنتی الجی گروپ؛ عرضه‌کننده لوازم خانگی، کالای خواب، مواد غذایی، پلاستیک، لوازم‌التحریر و پوشاک
              با تضمین اصالت و قیمت منصفانه.
            </p>
            <div className="mt-4 flex gap-2">
              <span className="grid size-10 place-items-center rounded-xl bg-secondary text-muted-foreground">
                <Instagram className="size-4" />
              </span>
              <span className="grid size-10 place-items-center rounded-xl bg-secondary text-muted-foreground">
                <Send className="size-4" />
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
                  مجله الجی گروپ
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-brand">
                  سبد خرید و پرداخت
                </Link>
              </li>
              <li>شرایط ارسال و مرجوعی</li>
              <li>تماس با ما: 09330303882</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© تمامی حقوق این سایت برای الجی گروپ (LGRGroup.ir) محفوظ است.</p>
          <p>پرداخت امن با درگاه‌های زرین‌پال، آیدی‌پی و نکست‌پی</p>
        </div>
      </div>
    </footer>
  );
}