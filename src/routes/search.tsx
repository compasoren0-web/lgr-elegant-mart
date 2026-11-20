import { createFileRoute } from "@tanstack/react-router";
import { absUrl } from "@/lib/seo";
import { z } from "zod";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/store/ProductCard";

export const Route = createFileRoute("/search")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "جستجوی کالا | گروه لشگری" },
      {
        name: "description",
        content: "جستجوی سریع در میان هزاران کالای فروشگاه گروه لشگری بر اساس نام محصول یا برند.",
      },
      { property: "og:title", content: "جستجوی کالا | گروه لشگری" },
      { property: "og:description", content: "جستجوی هوشمند کالا در گروه لشگری." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/search") },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: absUrl("/search") }],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { products } = useStore();
  const term = (q ?? "").trim();
  const items = term
    ? products.filter((p) => p.title.includes(term) || p.brand.includes(term))
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-1 text-xl font-black">نتایج جستجو برای «{term}»</h1>
      <p className="num mb-5 text-xs text-muted-foreground">
        {items.length.toLocaleString("fa-IR")} کالا یافت شد
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {items.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
      {items.length === 0 && (
        <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          کالایی مطابق جستجوی شما پیدا نشد.
        </p>
      )}
    </div>
  );
}
