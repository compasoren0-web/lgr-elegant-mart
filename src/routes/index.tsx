import { createFileRoute, Link } from "@tanstack/react-router";
import { absUrl, SITE_URL } from "@/lib/seo";
import { ArrowLeft, Flame } from "lucide-react";
import { dailyArticles } from "@/data/articles";
import { HeroSlider } from "@/components/store/HeroSlider";
import { ProductRail } from "@/components/store/ProductRail";
import { ProductCard } from "@/components/store/ProductCard";
import { FlashCountdown } from "@/components/store/FlashCountdown";
import { useStore } from "@/lib/store";

const title = "گروه لشگری | خرید لوازم خانگی، کالای خواب و مواد غذایی";
const description =
  "فروشگاه اینترنتی گروه لشگری؛ خرید تلویزیون، یخچال، لباسشویی، تشک و کالای خواب، برنج و روغن، پلاستیک، لوازم‌التحریر و پوشاک با تضمین اصالت و ارسال سریع.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/") },
    ],
    links: [{ rel: "canonical", href: absUrl("/") }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: "گروه لشگری",
          alternateName: "Lashgari Group",
          url: `${SITE_URL}/`,
          inLanguage: "fa-IR",
          publisher: { "@id": `${SITE_URL}/#organization` },
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { recent, products, categories, featured, bestSellers, flashSales, newArrivals, catalogLoading, catalogError } = useStore();
  const recentItems = products.filter((p) => recent.includes(p.slug));

  return (
    <div className="mx-auto max-w-7xl px-4 py-4">
      <HeroSlider />
      {catalogError && <p role="status" className="my-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">اتصال به فهرست محصولات برقرار نشد. لطفاً صفحه را تازه‌سازی کنید.</p>}
      {catalogLoading && products.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">در حال دریافت محصولات فروشگاه…</p>}

      <section className="py-6">
        <h2 className="mb-5 text-[13px] font-extrabold sm:text-xl">خرید بر اساس دسته‌بندی</h2>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pt-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/category/$slug"
              params={{ slug: c.slug }}
              className="group w-20 shrink-0 text-center transition-transform active:-translate-y-0.5 sm:w-auto sm:rounded-2xl sm:border sm:border-border sm:bg-card sm:p-3 sm:transition-all sm:hover:-translate-y-0.5 sm:hover:border-transparent sm:hover:shadow-[0_0_12px_5px_oklch(0.19_0.03_260/0.4)]"
            >
              <span className="mx-auto block size-16 overflow-hidden rounded-full ring-2 ring-brand-soft transition-shadow group-active:shadow-[0_2px_8px_-2px_oklch(0.19_0.03_260/0.25)] sm:size-20">
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  className="size-full object-cover"
                />
              </span>
              <p className="mt-2 text-[11px] font-bold group-hover:text-brand sm:text-sm">
                {c.title}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl gradient-warm p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 text-orange-foreground">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-card/90 shadow-float">
              <Flame className="size-5 text-orange" fill="currentColor" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-[13px] font-black sm:text-xl">
                فروش شگفت‌انگیز (جمعه بازار)
              </h2>
              <p className="truncate text-[11px] font-bold opacity-90">
                این تخفیف‌ها فقط روزهای جمعه فعال است
              </p>
            </div>
          </div>
          <FlashCountdown />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {flashSales.map((p) => (
            <ProductCard key={p.slug} product={p} className="w-full" />
          ))}
        </div>
      </section>

      <ProductRail title="پیشنهاد ویژه گروه لشگری" subtitle="منتخب کارشناسان ما" items={featured} />

      <section className="grid gap-3 py-4 sm:grid-cols-3">
        {categories.slice(0, 3).map((c, i) => (
          <Link
            key={c.slug}
            to="/category/$slug"
            params={{ slug: c.slug }}
            className="relative h-32 overflow-hidden rounded-2xl"
          >
            <img src={c.image} alt={c.title} loading="lazy" className="size-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-l from-brand-deep/90 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center gap-1 px-4">
              <p className="text-base font-extrabold text-primary-foreground">{c.title}</p>
              <p className="text-[11px] text-primary-foreground/80">
                {i === 0 ? "تا ۳۰٪ تخفیف" : i === 1 ? "خواب بی‌نقص" : "قیمت عمده"}
              </p>
              <span className="mt-1 flex items-center gap-1 text-[11px] font-bold text-orange">
                مشاهده <ArrowLeft className="size-3" />
              </span>
            </div>
          </Link>
        ))}
      </section>

      <ProductRail
        title="پرفروش‌ترین‌ها"
        subtitle="انتخاب هزاران مشتری"
        items={bestSellers}
        accent="orange"
      />
      <ProductRail
        title="جدیدترین محصولات"
        subtitle="تازه رسیده به انبار"
        items={newArrivals}
        accent="emerald"
      />

      {recentItems.length > 0 && <ProductRail title="بازدیدهای اخیر شما" items={recentItems} />}

      <section className="py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[13px] font-extrabold sm:text-xl">مجله گروه لشگری</h2>
          <Link to="/blog" className="text-xs font-bold text-brand hover:underline">
            همه مقالات
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {dailyArticles(3).map((p) => (
            <Link
              key={p.slug}
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_oklch(0.53_0.03_258/0.18),0_8px_22px_-10px_oklch(0.53_0.03_258/0.35)]"
            >
              <img
                src={p.cover}
                alt={p.title}
                loading="lazy"
                width={1280}
                height={720}
                className="aspect-video w-full object-cover"
              />
              <div className="p-5">
                <span className="rounded-full bg-emerald-soft px-3 py-1 text-[11px] font-bold text-emerald">
                  {p.tag}
                </span>
                <h3 className="mt-3 text-sm font-extrabold leading-6 group-hover:text-brand">
                  {p.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
