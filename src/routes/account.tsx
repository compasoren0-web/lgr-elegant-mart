import { useState } from "react";
import { absUrl } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, Package, Smartphone, User } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "ورود و حساب کاربری | گروه لشگری" },
      {
        name: "description",
        content: "ورود با رمز عبور یا کد یک‌بار مصرف پیامکی و مدیریت سفارش‌های شما در گروه لشگری.",
      },
      { property: "og:title", content: "ورود و حساب کاربری | گروه لشگری" },
      { property: "og:description", content: "ورود سریع با کد پیامکی و پیگیری سفارش‌ها." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/account") },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: absUrl("/account") }],
  }),
  component: AccountPage,
});

function AccountPage() {
  const [mode, setMode] = useState<"otp" | "password">("otp");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <section className="rounded-3xl border border-border bg-card p-5">
          <h1 className="text-xl font-black">ورود به گروه لشگری</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            برای پیگیری سفارش‌ها و خرید سریع‌تر وارد شوید.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1 text-xs font-bold">
            {(
              [
                ["otp", "کد پیامکی"],
                ["password", "رمز عبور"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`rounded-lg py-2.5 ${mode === k ? "bg-card text-brand" : "text-muted-foreground"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("ورود کاربران پس از فعال‌سازی بک‌اند در دسترس خواهد بود");
            }}
          >
            <label className="block text-xs font-bold">
              شماره موبایل
              <span className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-secondary px-3 py-3">
                <Smartphone className="size-4 text-muted-foreground" />
                <input
                  inputMode="numeric"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  className="num w-full bg-transparent text-sm outline-none"
                />
              </span>
            </label>
            {mode === "password" && (
              <label className="block text-xs font-bold">
                رمز عبور
                <input
                  type="password"
                  className="mt-1.5 w-full rounded-xl border border-border bg-secondary px-3 py-3 text-sm outline-none"
                />
              </label>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-brand py-3.5 text-sm font-bold text-brand-foreground"
            >
              {mode === "otp" ? "ارسال کد تأیید" : "ورود"}
            </button>
          </form>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Package, t: "سفارش‌های من", d: "پیگیری مرحله‌به‌مرحله ارسال" },
            { icon: User, t: "اطلاعات حساب", d: "آدرس‌ها و اطلاعات تماس" },
            { icon: Bell, t: "اطلاع‌رسانی‌ها", d: "کاهش قیمت و موجود شدن کالا" },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-border bg-card p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
                <x.icon className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold">{x.t}</p>
              <p className="mt-1 text-xs text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
