import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, Clock3 } from "lucide-react";
import { absUrl } from "@/lib/seo";
import { articles } from "@/data/articles";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "مجله گروه لشگری | راهنمای خرید و سبک زندگی" },
      {
        name: "description",
        content:
          "راهنمای خرید لوازم خانگی، کالای خواب و مواد غذایی؛ مقالات کاربردی تیم کارشناسان گروه لشگری.",
      },
      { property: "og:title", content: "مجله گروه لشگری | راهنمای خرید" },
      { property: "og:description", content: "مقالات و راهنمای خرید تخصصی تیم گروه لشگری." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/blog") },
    ],
    links: [{ rel: "canonical", href: absUrl("/blog") }],
  }),
  component: BlogLayout,
});

function BlogLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isIndex = pathname === "/blog" || pathname === "/blog/";
  if (!isIndex) return <Outlet />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-1 text-2xl font-black">مجله گروه لشگری</h1>
      <p className="mb-5 text-sm text-muted-foreground">
        راهنمای خرید و نکات کاربردی از کارشناسان ما
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {articles.map((p) => (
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
            <div className="flex flex-1 flex-col p-5">
              <span className="w-fit rounded-full bg-emerald-soft px-3 py-1 text-[11px] font-bold text-emerald">
                {p.tag}
              </span>
              <h2 className="mt-3 text-base font-extrabold leading-7 group-hover:text-brand">
                {p.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{p.excerpt}</p>
              <div className="mt-4 flex items-center justify-between pt-1 text-xs font-bold text-brand">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock3 className="size-3.5" />
                  <span className="num">{p.readMinutes.toLocaleString("fa-IR")} دقیقه</span>
                </span>
                <span className="flex items-center gap-1">
                  خواندن مقاله
                  <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
