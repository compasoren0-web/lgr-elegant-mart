import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/data/catalog";
import { ProductCard } from "./ProductCard";

type Props = {
  title: string;
  subtitle?: string;
  items: Product[];
  categorySlug?: string;
  accent?: "brand" | "orange" | "emerald";
};

export function ProductRail({ title, subtitle, items, categorySlug, accent = "brand" }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: "smooth" });
  };

  if (items.length === 0) return null;
  const bar = accent === "orange" ? "bg-orange" : accent === "emerald" ? "bg-emerald" : "bg-brand";
  const wash =
    accent === "orange"
      ? "bg-orange-soft/30"
      : accent === "emerald"
        ? "bg-emerald-soft/30"
        : "bg-brand-soft/30";

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`h-7 w-1.5 shrink-0 rounded-full ${bar}`} aria-hidden />
          <div className="min-w-0">
            <h2 className="truncate text-[13px] font-extrabold sm:text-xl">{title}</h2>
            {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {categorySlug && (
          <Link
            to="/category/$slug"
            params={{ slug: categorySlug }}
            className="flex shrink-0 items-center gap-1 text-xs font-bold text-brand hover:underline"
          >
            مشاهده همه
            <ChevronLeft className="size-4" />
          </Link>
        )}
      </div>
      <div className={`group relative rounded-2xl ${wash} p-3 sm:p-4`}>
        <div
          ref={trackRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
        >
          {items.map((p) => (
            <ProductCard
              key={p.slug}
              product={p}
              className="w-[calc((100%-0.75rem)/2)] shrink-0 snap-start sm:w-52"
            />
          ))}
        </div>

        <button
          type="button"
          aria-label="محصولات بعدی"
          onClick={() => scrollBy(1)}
          className="absolute right-0 top-1/2 z-10 hidden -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card p-2 opacity-0 shadow-float transition-opacity hover:bg-accent group-hover:opacity-100 sm:flex"
        >
          <ChevronRight className="size-5" />
        </button>
        <button
          type="button"
          aria-label="محصولات قبلی"
          onClick={() => scrollBy(-1)}
          className="absolute left-0 top-1/2 z-10 hidden -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card p-2 opacity-0 shadow-float transition-opacity hover:bg-accent group-hover:opacity-100 sm:flex"
        >
          <ChevronLeft className="size-5" />
        </button>
      </div>
    </section>
  );
}
