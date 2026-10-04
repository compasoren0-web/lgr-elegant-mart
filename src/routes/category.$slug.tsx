import { useMemo, useState } from "react";
import { absUrl } from "@/lib/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { byCategory, formatPrice, getCategory } from "@/data/catalog";
import { ProductCard } from "@/components/store/ProductCard";

const searchSchema = z.object({
  sub: z.string().optional(),
  sort: z.enum(["popular", "cheap", "expensive", "new"]).optional(),
});

export const Route = createFileRoute("/category/$slug")({
  validateSearch: searchSchema,
  loader: ({ params }) => {
    const category = getCategory(params.slug);
    if (!category) throw notFound();
    return { title: category.title, tagline: category.tagline };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData)
      return {
        meta: [
          { title: "دسته‌بندی یافت نشد | گروه لشگری" },
          { name: "robots", content: "noindex" },
        ],
      };
    const title = `خرید ${loaderData.title} | گروه لشگری`;
    return {
      meta: [
        { title },
        {
          name: "description",
          content: `${loaderData.tagline} — خرید آنلاین ${loaderData.title} با گارانتی رسمی و ارسال سریع از گروه لشگری.`,
        },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.tagline },
        { property: "og:type", content: "website" },
        { property: "og:url", content: absUrl(`/category/${params.slug}`) },
      ],
      links: [{ rel: "canonical", href: absUrl(`/category/${params.slug}`) }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "خانه", item: absUrl("/") },
              {
                "@type": "ListItem",
                position: 2,
                name: "دسته‌بندی‌ها",
                item: absUrl("/categories"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: loaderData.title,
                item: absUrl(`/category/${params.slug}`),
              },
            ],
          }),
        },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { sub, sort } = Route.useSearch();
  const category = getCategory(slug)!;
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  const items = useMemo(() => {
    let list = byCategory(slug);
    if (sub) list = list.filter((p) => p.sub === sub);
    if (maxPrice) list = list.filter((p) => p.price <= maxPrice);
    const sorted = [...list];
    if (sort === "cheap") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "expensive") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "new") sorted.reverse();
    else sorted.sort((a, b) => b.reviews - a.reviews);
    return sorted;
  }, [slug, sub, sort, maxPrice]);

  const sorts = [
    { key: "popular", label: "محبوب‌ترین" },
    { key: "new", label: "جدیدترین" },
    { key: "cheap", label: "ارزان‌ترین" },
    { key: "expensive", label: "گران‌ترین" },
  ] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <nav aria-label="مسیر" className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-brand">
          خانه
        </Link>
        <span>/</span>
        <span className="text-foreground">{category.title}</span>
        {sub && (
          <>
            <span>/</span>
            <span className="text-foreground">
              {category.children.find((c) => c.slug === sub)?.title}
            </span>
          </>
        )}
      </nav>

      <div className="overflow-hidden rounded-3xl border border-border bg-card">
        <div className="relative h-32 sm:h-44">
          <img
            src={category.image}
            alt={category.title}
            loading="lazy"
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-l from-brand-deep/90 to-brand-deep/30" />
          <div className="absolute inset-0 flex flex-col justify-center gap-1 px-5">
            <h1 className="text-xl font-black text-primary-foreground sm:text-3xl">
              {category.title}
            </h1>
            <p className="text-xs text-primary-foreground/80 sm:text-sm">{category.tagline}</p>
          </div>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto p-3">
          <Link
            to="/category/$slug"
            params={{ slug }}
            search={{}}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${!sub ? "bg-brand text-brand-foreground" : "bg-secondary text-muted-foreground"}`}
          >
            همه
          </Link>
          {category.children.map((c) => (
            <Link
              key={c.slug}
              to="/category/$slug"
              params={{ slug }}
              search={{ sub: c.slug }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${sub === c.slug ? "bg-brand text-brand-foreground" : "bg-secondary text-muted-foreground"}`}
            >
              {c.title}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden h-fit rounded-2xl border border-border bg-card p-4 lg:block">
          <p className="mb-3 text-sm font-bold">فیلترها</p>
          <p className="mb-2 text-xs text-muted-foreground">حداکثر قیمت</p>
          <div className="space-y-2">
            {[5_000_000, 20_000_000, 50_000_000, null].map((v) => (
              <button
                key={String(v)}
                type="button"
                onClick={() => setMaxPrice(v)}
                className={`num block w-full rounded-xl px-3 py-2 text-start text-xs ${maxPrice === v ? "bg-brand-soft font-bold text-brand" : "bg-secondary text-muted-foreground"}`}
              >
                {v ? `تا ${formatPrice(v)} تومان` : "بدون محدودیت"}
              </button>
            ))}
          </div>
        </aside>

        <div>
          <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto">
            <span className="shrink-0 text-xs text-muted-foreground">مرتب‌سازی:</span>
            {sorts.map((s) => (
              <Link
                key={s.key}
                to="/category/$slug"
                params={{ slug }}
                search={{ ...(sub ? { sub } : {}), sort: s.key }}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${(sort ?? "popular") === s.key ? "border-brand text-brand" : "border-border text-muted-foreground"}`}
              >
                {s.label}
              </Link>
            ))}
            <span className="num ms-auto shrink-0 text-xs text-muted-foreground">
              {items.length.toLocaleString("fa-IR")} کالا
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
          {items.length === 0 && (
            <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              کالایی با این فیلترها یافت نشد.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
