import { createFileRoute } from "@tanstack/react-router";
import { absUrl, SITE_URL } from "@/lib/seo";
import { posts } from "@/data/catalog";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "مجله الجی گروپ | راهنمای خرید و سبک زندگی" },
      { name: "description", content: "راهنمای خرید لوازم خانگی، کالای خواب و مواد غذایی؛ مقالات کاربردی تیم کارشناسان الجی گروپ." },
      { property: "og:title", content: "مجله الجی گروپ | راهنمای خرید" },
      { property: "og:description", content: "مقالات و راهنمای خرید تخصصی تیم الجی گروپ." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absUrl("/blog") },
    ],
    links: [{ rel: "canonical", href: absUrl("/blog") }],
  }),
  component: BlogPage,
});

function BlogPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-1 text-2xl font-black">مجله الجی گروپ</h1>
      <p className="mb-5 text-sm text-muted-foreground">راهنمای خرید و نکات کاربردی از کارشناسان ما</p>
      <div className="grid gap-4 md:grid-cols-3">
        {posts.map((p) => (
          <article key={p.slug} className="rounded-2xl border border-border bg-card p-5">
            <span className="rounded-full bg-emerald-soft px-3 py-1 text-[11px] font-bold text-emerald">{p.tag}</span>
            <h2 className="mt-3 text-base font-extrabold leading-7">{p.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{p.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  );
}