import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { absUrl } from "@/lib/seo";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/catalog-utils";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "سبد خرید | گروه لشگری" },
      {
        name: "description",
        content:
          "بررسی سبد خرید و تکمیل سفارش با پرداخت امن از طریق درگاه‌های زرین‌پال، آیدی‌پی و نکست‌پی.",
      },
      { property: "og:title", content: "سبد خرید | گروه لشگری" },
      { property: "og:description", content: "تکمیل سفارش و پرداخت امن در فروشگاه گروه لشگری." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/cart") },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: absUrl("/cart") }],
  }),
  component: CartPage,
});

const gateways = ["زرین‌پال", "آیدی‌پی", "نکست‌پی"];

function CartPage() {
  const { lines, setQty, remove, total, clear } = useStore();
  const [shippingConfig, setShippingConfig] = useState({ fee: 49_000, freeThreshold: 500_000 });
  useEffect(() => {
    let active = true;
    (supabase as any).from("store_settings").select("settings").eq("id", 1).maybeSingle().then(({ data }: any) => {
      if (!active || !data?.settings) return;
      const config = data.settings;
      setShippingConfig({
        fee: Math.max(0, Number(config.shipping_fee_toman ?? 49_000)),
        freeThreshold: Math.max(0, Number(config.free_shipping_threshold_toman ?? 500_000)),
      });
    });
    return () => { active = false; };
  }, []);
  const shipping = total === 0 || (shippingConfig.freeThreshold > 0 && total >= shippingConfig.freeThreshold)
    ? 0
    : shippingConfig.fee;
  const [contactBusy, setContactBusy] = useState(false);

  async function requestSellerContact() {
    if (contactBusy || lines.length === 0) return;
    setContactBusy(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        toast.error("برای ثبت درخواست تماس، ابتدا وارد حساب کاربری خود شوید.");
        window.location.assign("/account");
        return;
      }
      const items = lines.map(({ product, qty }) => ({ slug: product.slug, quantity: qty }));
      const { data, error } = await (supabase as any).rpc("create_contact_order", { p_items: items });
      if (error) throw error;
      clear();
      toast.success(`درخواست شما با شماره ${data?.order_number ?? ""} ثبت شد. فروشنده برای هماهنگی با شما تماس می‌گیرد.`);
    } catch (error) {
      console.error("[Contact order]", error);
      toast.error(error instanceof Error ? error.message : "ثبت درخواست تماس ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setContactBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-5 text-2xl font-black">سبد خرید</h1>

      {lines.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">سبد خرید شما خالی است.</p>
          <Link
            to="/categories"
            className="mt-4 inline-block rounded-xl bg-brand px-5 py-3 text-sm font-bold text-brand-foreground"
          >
            شروع خرید
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <ul className="space-y-3">
            {lines.map(({ product, qty }) => (
              <li
                key={product.slug}
                className="grid grid-cols-[80px_minmax(0,1fr)] gap-3 rounded-2xl border border-border bg-card p-3"
              >
                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  className="size-20 overflow-hidden rounded-xl bg-secondary"
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    to="/product/$slug"
                    params={{ slug: product.slug }}
                    className="line-clamp-2 text-sm font-bold"
                  >
                    {product.title}
                  </Link>
                  <p className="num mt-1 text-sm font-extrabold">
                    {formatPrice(product.price * qty)} تومان
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center gap-2 rounded-xl bg-secondary px-2 py-1">
                      <button
                        type="button"
                        aria-label="کاهش"
                        onClick={() => setQty(product.slug, qty - 1)}
                        className="size-7 rounded-lg bg-card font-bold"
                      >
                        −
                      </button>
                      <span className="num text-sm font-bold">{qty.toLocaleString("fa-IR")}</span>
                      <button
                        type="button"
                        aria-label="افزایش"
                        onClick={() => setQty(product.slug, qty + 1)}
                        className="size-7 rounded-lg bg-card font-bold"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(product.slug)}
                      className="flex items-center gap-1 text-xs text-destructive"
                    >
                      <Trash2 className="size-4" />
                      حذف
                    </button>
                  </div>
                </div>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={clear}
                className="text-xs text-muted-foreground underline"
              >
                خالی کردن سبد
              </button>
            </li>
          </ul>

          <aside className="h-fit rounded-3xl border border-border bg-card p-4 lg:sticky lg:top-40">
            <p className="mb-3 text-sm font-bold">خلاصه سفارش</p>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">مبلغ کالاها</dt>
                <dd className="num font-bold">{formatPrice(total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">هزینه ارسال</dt>
                <dd className="num font-bold text-emerald">
                  {shipping === 0 ? "رایگان" : formatPrice(shipping)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <dt className="font-bold">مبلغ قابل پرداخت</dt>
                <dd className="num text-base font-black">{formatPrice(total + shipping)} تومان</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => toast.success("اتصال به درگاه پرداخت در مرحله بعد فعال می‌شود")}
              className="mt-4 w-full rounded-xl bg-orange py-3.5 text-sm font-bold text-orange-foreground"
            >
              تکمیل خرید و پرداخت
            </button>
            <button
              type="button"
              onClick={() => void requestSellerContact()}
              disabled={contactBusy || lines.length === 0}
              className="mt-2 w-full rounded-xl border border-brand bg-card py-3.5 text-sm font-bold text-brand transition-colors hover:bg-brand/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {contactBusy ? "در حال ثبت درخواست…" : "تماس با فروشنده"}
            </button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              ثبت درخواست تماس فقط برای کاربران واردشده امکان‌پذیر است.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {gateways.map((g) => (
                <span
                  key={g}
                  className="rounded-full bg-secondary px-3 py-1 text-[11px] text-muted-foreground"
                >
                  {g}
                </span>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
