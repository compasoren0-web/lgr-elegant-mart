import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/catalog";
import { discountPercent, formatPrice } from "@/lib/catalog-utils";
import { useStore } from "@/lib/store";
import { Stars } from "./Stars";
import { cn } from "@/lib/utils";

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { add, toggleWish, wishlist } = useStore();
  const off = discountPercent(product);
  const wished = wishlist.includes(product.slug);

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]",
        className,
      )}
    >
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-square overflow-hidden bg-secondary"
      >
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          decoding="async"
          width={600}
          height={600}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-2 flex flex-col gap-1 start-2">
          {off > 0 && (
            <span className="num rounded-full bg-orange px-2 py-0.5 text-[11px] font-bold text-orange-foreground">
              ٪{off.toLocaleString("fa-IR")}
            </span>
          )}
          {product.badges?.map((b) => (
            <span
              key={b}
              className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-brand"
            >
              {b}
            </span>
          ))}
        </div>
      </Link>

      <button
        type="button"
        aria-label="افزودن به علاقه‌مندی"
        onClick={() => {
          toggleWish(product.slug);
          toast.success(wished ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد");
        }}
        className="absolute top-2 grid size-9 place-items-center rounded-full bg-card/90 text-muted-foreground backdrop-blur transition-colors hover:text-orange end-2"
      >
        <Heart className={cn("size-4", wished && "fill-orange text-orange")} />
      </button>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <span className="text-[11px] font-medium text-muted-foreground">{product.brand}</span>
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="line-clamp-2 min-h-11 text-sm font-bold leading-6 transition-colors hover:text-brand"
        >
          {product.title}
        </Link>
        {product.rating > 0 && <Stars rating={product.rating} />}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div className="flex flex-col">
            {product.oldPrice && (
              <span className="num text-xs text-muted-foreground line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
            <span className="num text-base font-extrabold">
              {formatPrice(product.price)}{" "}
              <span className="text-[11px] font-medium text-muted-foreground">تومان</span>
            </span>
          </div>
          <button
            type="button"
            aria-label={product.stock > 0 ? "افزودن به سبد خرید" : "ناموجود"}
            disabled={product.stock <= 0}
            onClick={() => {
              add(product.slug);
              toast.success("به سبد خرید اضافه شد");
            }}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-brand-foreground transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingCart className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
