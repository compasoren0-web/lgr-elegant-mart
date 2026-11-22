import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronLeft,
  CreditCard,
  Menu,
  PackagePlus,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/catalog-utils";
import { useStore } from "@/lib/store";
import { useAuthSession } from "@/lib/auth-session";

export function Header() {
  const { user } = useAuthSession();
  const { count, categories, products } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();
  const term = q.trim();
  const results = term ? products.filter((p) => p.title.includes(term) || p.brand.includes(term)).slice(0, 6) : [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    navigate({ to: "/search", search: { q: q.trim() } });
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
        <div className="gradient-brand text-primary-foreground">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-[11px] sm:text-xs">
            <p className="truncate">ارسال رایگان برای خریدهای بالای ۵ میلیون تومان</p>
            <p className="hidden shrink-0 sm:block">پشتیبانی: ۰۹۳۳۰۳۰۳۸۸۲</p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="منو"
                onClick={() => setMobileMenu(true)}
                className="grid size-10 place-items-center rounded-xl bg-secondary text-foreground lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <Link to="/" className="flex shrink-0 flex-col leading-none">
                <span className="text-lg font-black text-brand sm:text-xl">Lashgari Group</span>
                <span className="hidden text-[10px] font-medium text-muted-foreground sm:block">
                  فروشگاه چند منظوره گروه لشگری
                </span>
              </Link>
            </div>

            <form onSubmit={submit} className="relative min-w-0">
              <div className="flex items-center gap-2 rounded-2xl border border-border bg-secondary px-3 py-2.5 focus-within:border-brand">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setOpen(true);
                  }}
                  onFocus={() => setOpen(true)}
                  onBlur={() => setTimeout(() => setOpen(false), 150)}
                  placeholder="جستجوی محصول، برند یا دسته‌بندی…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  aria-label="جستجو"
                />
              </div>
              {open && results.length > 0 && (
                <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-float)]">
                  {results.map((p) => (
                    <Link
                      key={p.slug}
                      to="/product/$slug"
                      params={{ slug: p.slug }}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-secondary"
                    >
                      <img
                        src={p.image}
                        alt=""
                        loading="lazy"
                        className="size-10 rounded-lg object-cover"
                      />
                      <span className="min-w-0 flex-1 truncate text-sm">{p.title}</span>
                      <span className="num shrink-0 text-xs font-bold text-brand">
                        {formatPrice(p.price)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </form>

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                to="/account"
                className="hidden items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-bold text-foreground hover:border-brand lg:flex"
              >
                <User className="size-4" />
                {user ? "حساب کاربری" : "ورود | ثبت‌نام"}
              </Link>
              <Link
                to="/order-request"
                className="hidden items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-bold text-foreground hover:border-brand lg:flex"
              >
                <PackagePlus className="size-4" />
                محصول سفارشی
              </Link>

              <Link
                to="/account"
                aria-label={user ? "حساب کاربری" : "ورود | ثبت‌نام"}
                className="hidden items-center gap-1 rounded-xl border border-border px-2 py-2 text-[11px] font-bold text-foreground hover:border-brand md:flex lg:hidden"
              >
                <User className="size-4" />
                {user ? "حساب" : "ورود"}
              </Link>
              <Link
                to="/order-request"
                aria-label="محصول سفارشی"
                className="hidden items-center gap-1 rounded-xl border border-border px-2 py-2 text-[11px] font-bold text-foreground hover:border-brand md:flex lg:hidden"
              >
                <PackagePlus className="size-4" />
                سفارشی
              </Link>
              <Link
                to="/cart"
                aria-label="سبد خرید"
                className="relative grid size-10 place-items-center rounded-xl bg-brand text-brand-foreground"
              >
                <ShoppingBag className="size-5" />
                {count > 0 && (
                  <span className="num absolute -top-1 grid size-5 place-items-center rounded-full bg-orange text-[10px] font-bold text-orange-foreground -end-1">
                    {count.toLocaleString("fa-IR")}
                  </span>
                )}
              </Link>
            </div>
          </div>

          <nav aria-label="دسته‌بندی‌ها" className="hidden items-center gap-1 pb-1 lg:flex">
            {categories.map((c) => (
              <div key={c.slug} className="group relative">
                <Link
                  to="/category/$slug"
                  params={{ slug: c.slug }}
                  className="flex items-center gap-1 rounded-xl px-3 py-2.5 text-sm font-bold text-foreground transition-colors group-hover:bg-brand-soft group-hover:text-brand"
                >
                  {c.title}
                </Link>
                <div className="pointer-events-none absolute start-0 top-full z-50 w-[560px] translate-y-1 opacity-0 transition-all group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="mt-1 grid grid-cols-[1fr_180px] gap-4 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-float)]">
                    <ul className="grid grid-cols-2 gap-1">
                      {c.children.map((s) => (
                        <li key={s.slug}>
                          <Link
                            to="/category/$slug"
                            params={{ slug: c.slug }}
                            search={{ sub: s.slug }}
                            className="flex items-center justify-between rounded-lg px-2 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-brand"
                          >
                            {s.title}
                            <ChevronLeft className="size-3.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="overflow-hidden rounded-xl">
                      <img
                        src={c.image}
                        alt={c.title}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <Link
              to="/blog"
              className="rounded-xl px-3 py-2.5 text-sm font-bold text-emerald hover:bg-emerald-soft"
            >
              مجله
            </Link>
            <Link
              to="/installments"
              className="group ms-auto flex items-center gap-2 rounded-lg border border-emerald/40 bg-emerald-soft px-3 py-1.5 text-xs font-extrabold text-emerald transition-all hover:border-emerald hover:shadow-[var(--shadow-card)]"
            >
              <CreditCard className="size-4 shrink-0" />
              <span>خرید اقساطی</span>
              <span className="rounded-md bg-emerald px-1.5 py-0.5 text-[10px] font-bold text-emerald-foreground">
                 ۴ تا ۲۴ قسط
              </span>
              <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            </Link>
          </nav>
        </div>
      </header>

      {mobileMenu && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="بستن"
            onClick={() => setMobileMenu(false)}
            className="absolute inset-0 bg-brand-deep/50"
          />
          <div className="absolute inset-y-0 end-0 w-[86%] max-w-sm overflow-y-auto bg-card p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-black text-brand">Lashgari Group</span>
              <button type="button" aria-label="بستن منو" onClick={() => setMobileMenu(false)}>
                <X className="size-5" />
              </button>
            </div>
            <Link
              to="/installments"
              onClick={() => setMobileMenu(false)}
              className="mb-3 flex items-center justify-between rounded-xl border border-emerald/40 bg-emerald-soft px-3 py-2.5 text-sm font-extrabold text-emerald"
            >
              <span className="flex items-center gap-2">
                <CreditCard className="size-4" />
                خرید اقساطی
              </span>
              <span className="rounded-md bg-emerald px-1.5 py-0.5 text-[10px] text-emerald-foreground">
                 ۴ تا ۲۴ قسط
              </span>
            </Link>
            <Link
              to="/order-request"
              onClick={() => setMobileMenu(false)}
              className="mb-3 flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-extrabold"
            >
              <PackagePlus className="size-4" />
              محصول سفارشی
            </Link>
            <ul className="space-y-3">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    to="/category/$slug"
                    params={{ slug: c.slug }}
                    onClick={() => setMobileMenu(false)}
                    className="block rounded-xl bg-secondary px-3 py-3 text-sm font-bold"
                  >
                    {c.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-1.5 px-1">
                    {c.children.map((s) => (
                      <Link
                        key={s.slug}
                        to="/category/$slug"
                        params={{ slug: c.slug }}
                        search={{ sub: s.slug }}
                        onClick={() => setMobileMenu(false)}
                        className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        {s.title}
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
