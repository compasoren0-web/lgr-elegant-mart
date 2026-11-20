import { createFileRoute, Link } from "@tanstack/react-router";
import { absUrl } from "@/lib/seo";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "دسته‌بندی محصولات | گروه لشگری" },
      {
        name: "description",
        content:
          "همه دسته‌بندی‌های فروشگاه گروه لشگری؛ از لوازم خانگی و کالای خواب تا مواد غذایی و پوشاک.",
      },
      { property: "og:title", content: "دسته‌بندی محصولات | گروه لشگری" },
      {
        property: "og:description",
        content: "مرور سریع تمام دسته‌بندی‌ها و زیرشاخه‌های فروشگاه گروه لشگری.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/categories") },
    ],
    links: [{ rel: "canonical", href: absUrl("/categories") }],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { categories, catalogLoading } = useStore();
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-5 text-2xl font-black">دسته‌بندی‌ها</h1>
      {catalogLoading && categories.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">در حال دریافت دسته‌بندی‌ها…</p>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <section
            key={c.slug}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <Link to="/category/$slug" params={{ slug: c.slug }} className="relative block h-28">
              <img src={c.image} alt={c.title} loading="lazy" className="size-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-l from-brand-deep/90 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center px-4">
                <h2 className="text-lg font-extrabold text-primary-foreground">{c.title}</h2>
                <p className="text-[11px] text-primary-foreground/80">{c.tagline}</p>
              </div>
            </Link>
            <div className="flex flex-wrap gap-1.5 p-3">
              {c.children.map((s) => (
                <Link
                  key={s.slug}
                  to="/category/$slug"
                  params={{ slug: c.slug }}
                  search={{ sub: s.slug }}
                  className="rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground hover:bg-brand-soft hover:text-brand"
                >
                  {s.title}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
