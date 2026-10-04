import { useEffect, useState } from "react";
import { absUrl } from "@/lib/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  Check,
  Heart,
  MessageCircleQuestion,
  PlayCircle,
  ShieldCheck,
  Truck,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { discountPercent, formatPrice, getProduct, relatedTo } from "@/data/catalog";
import { ProductRail } from "@/components/store/ProductRail";
import { Stars } from "@/components/store/Stars";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return {
      title: product.title,
      brand: product.brand,
      price: product.price,
      rating: product.rating,
      reviews: product.reviews,
    };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData)
      return {
        meta: [{ title: "کالا یافت نشد | گروه لشگری" }, { name: "robots", content: "noindex" }],
      };
    const title = `${loaderData.title} | گروه لشگری`;
    const description = `خرید ${loaderData.title} از برند ${loaderData.brand} با گارانتی رسمی، ضمانت اصالت کالا و ارسال سریع در فروشگاه گروه لشگری.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: absUrl(`/product/${params.slug}`) },
      ],
      links: [{ rel: "canonical", href: absUrl(`/product/${params.slug}`) }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: loaderData.title,
            description,
            sku: params.slug,
            url: absUrl(`/product/${params.slug}`),
            brand: { "@type": "Brand", name: loaderData.brand },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: loaderData.rating,
              reviewCount: loaderData.reviews,
            },
            offers: {
              "@type": "Offer",
              price: loaderData.price,
              priceCurrency: "IRR",
              url: absUrl(`/product/${params.slug}`),
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/NewCondition",
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "خانه", item: absUrl("/") },
              { "@type": "ListItem", position: 2, name: "محصولات", item: absUrl("/categories") },
              {
                "@type": "ListItem",
                position: 3,
                name: loaderData.title,
                item: absUrl(`/product/${params.slug}`),
              },
            ],
          }),
        },
      ],
    };
  },
  component: ProductPage,
});

const reviewsMock = [
  {
    name: "سارا م.",
    rating: 5,
    text: "کیفیت ساخت خیلی خوبه و بسته‌بندی سالم رسید. ارسال هم سریع بود.",
  },
  { name: "امیر ک.", rating: 4, text: "نسبت به قیمتش عالیه، فقط دفترچه راهنما فارسی نبود." },
];

const qaMock = [
  {
    q: "گارانتی این کالا چند ماهه است؟",
    a: "۱۸ ماه گارانتی رسمی شرکتی با خدمات پس از فروش سراسری.",
  },
  {
    q: "ارسال به شهرستان چند روز طول می‌کشد؟",
    a: "بین ۲ تا ۴ روز کاری بسته به مقصد، با پیک یا باربری.",
  },
];

function ProductPage() {
  const { slug } = Route.useParams();
  const product = getProduct(slug)!;
  const { add, toggleWish, wishlist, markViewed } = useStore();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"specs" | "reviews" | "qa">("specs");
  const [zoom, setZoom] = useState(false);
  const off = discountPercent(product);
  const wished = wishlist.includes(product.slug);

  useEffect(() => {
    markViewed(slug);
  }, [slug, markViewed]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <nav
        aria-label="مسیر"
        className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-brand">
          خانه
        </Link>
        <span>/</span>
        <Link to="/category/$slug" params={{ slug: product.category }} className="hover:text-brand">
          {product.category === "home-appliances" ? "لوازم خانگی" : product.category}
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <button
              type="button"
              onClick={() => setZoom((z) => !z)}
              className="block w-full overflow-hidden rounded-3xl border border-border bg-card"
              aria-label="بزرگ‌نمایی تصویر"
            >
              <img
                src={product.image}
                alt={product.title}
                width={1000}
                height={1000}
                fetchPriority="high"
                className={cn(
                  "aspect-square w-full object-cover transition-transform duration-500",
                  zoom && "scale-150",
                )}
              />
            </button>
            <div className="mt-3 flex gap-2">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-16 overflow-hidden rounded-xl border border-border bg-card"
                >
                  <img
                    src={product.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </span>
              ))}
              <span className="grid size-16 place-items-center rounded-xl border border-border bg-secondary text-muted-foreground">
                <PlayCircle className="size-6" />
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-brand">{product.brand}</p>
            <h1 className="mt-1 text-xl font-black leading-8 sm:text-2xl">{product.title}</h1>
            <div className="mt-3 flex items-center gap-4">
              <Stars rating={product.rating} reviews={product.reviews} />
              <span className="text-xs text-emerald">موجود در انبار</span>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              {product.specs.map((s) => (
                <li key={s.label} className="flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-emerald" />
                  <span className="text-foreground">{s.label}:</span> {s.value}
                </li>
              ))}
            </ul>

            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] text-muted-foreground">
              {[
                { icon: Truck, t: "ارسال سریع" },
                { icon: ShieldCheck, t: "اصالت کالا" },
                { icon: Undo2, t: "۷ روز بازگشت" },
              ].map((x) => (
                <div key={x.t} className="rounded-xl bg-secondary p-3">
                  <x.icon className="mx-auto mb-1 size-4 text-brand" />
                  {x.t}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] lg:sticky lg:top-40">
          {off > 0 && (
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="num rounded-full bg-orange px-2 py-0.5 font-bold text-orange-foreground">
                ٪{off.toLocaleString("fa-IR")} تخفیف
              </span>
              <span className="num text-muted-foreground line-through">
                {formatPrice(product.oldPrice!)}
              </span>
            </div>
          )}
          <p className="num text-2xl font-black">
            {formatPrice(product.price)}{" "}
            <span className="text-xs font-medium text-muted-foreground">تومان</span>
          </p>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-secondary p-2">
            <button
              type="button"
              aria-label="کاهش"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="size-8 rounded-lg bg-card font-bold"
            >
              −
            </button>
            <span className="num text-sm font-bold">{qty.toLocaleString("fa-IR")}</span>
            <button
              type="button"
              aria-label="افزایش"
              onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              className="size-8 rounded-lg bg-card font-bold"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              add(product.slug, qty);
              toast.success("به سبد خرید اضافه شد");
            }}
            className="mt-3 w-full rounded-xl bg-brand py-3.5 text-sm font-bold text-brand-foreground transition-transform active:scale-[0.99]"
          >
            افزودن به سبد خرید
          </button>
          <button
            type="button"
            onClick={() => toggleWish(product.slug)}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-bold"
          >
            <Heart className={cn("size-4", wished && "fill-orange text-orange")} />
            {wished ? "در علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی"}
          </button>
          <p className="num mt-3 text-center text-[11px] text-muted-foreground">
            تنها {product.stock.toLocaleString("fa-IR")} عدد در انبار باقی مانده
          </p>
        </aside>
      </div>

      <section className="mt-8 rounded-3xl border border-border bg-card p-4 sm:p-6">
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-border pb-3">
          {(
            [
              ["specs", "مشخصات و توضیحات"],
              ["reviews", "نظرات کاربران"],
              ["qa", "پرسش و پاسخ"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${tab === key ? "bg-brand text-brand-foreground" : "bg-secondary text-muted-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="pt-5">
          {tab === "specs" && (
            <div className="grid gap-6 md:grid-cols-2">
              <table className="w-full text-sm">
                <tbody>
                  {product.specs.map((s) => (
                    <tr key={s.label} className="border-b border-border">
                      <th
                        scope="row"
                        className="w-32 py-2.5 text-start font-medium text-muted-foreground"
                      >
                        {s.label}
                      </th>
                      <td className="py-2.5">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-sm leading-7 text-muted-foreground">{product.description}</p>
            </div>
          )}

          {tab === "reviews" && (
            <ul className="space-y-3">
              {reviewsMock.map((r) => (
                <li key={r.name} className="rounded-2xl bg-secondary p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{r.name}</span>
                    <Stars rating={r.rating} />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{r.text}</p>
                </li>
              ))}
            </ul>
          )}

          {tab === "qa" && (
            <ul className="space-y-3">
              {qaMock.map((x) => (
                <li key={x.q} className="rounded-2xl bg-secondary p-4">
                  <p className="flex items-center gap-2 text-sm font-bold">
                    <MessageCircleQuestion className="size-4 text-brand" />
                    {x.q}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{x.a}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ProductRail
        title="محصولات مرتبط"
        items={relatedTo(product)}
        categorySlug={product.category}
      />
    </div>
  );
}
