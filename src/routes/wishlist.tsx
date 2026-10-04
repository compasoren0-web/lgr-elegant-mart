import { createFileRoute, Link } from "@tanstack/react-router";
import { absUrl } from "@/lib/seo";
import { products } from "@/data/catalog";
import { ProductCard } from "@/components/store/ProductCard";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "علاقه‌مندی‌ها | گروه لشگری" },
      {
        name: "description",
        content: "لیست کالاهای مورد علاقه شما در فروشگاه گروه لشگری برای مقایسه و خرید بعدی.",
      },
      { property: "og:title", content: "علاقه‌مندی‌ها | گروه لشگری" },
      { property: "og:description", content: "کالاهای ذخیره‌شده شما در گروه لشگری." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/wishlist") },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: absUrl("/wishlist") }],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.slug));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-5 text-2xl font-black">علاقه‌مندی‌ها</h1>
      {items.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            هنوز کالایی به علاقه‌مندی‌ها اضافه نکرده‌اید.
          </p>
          <Link
            to="/categories"
            className="mt-4 inline-block rounded-xl bg-brand px-5 py-3 text-sm font-bold text-brand-foreground"
          >
            مشاهده دسته‌بندی‌ها
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
