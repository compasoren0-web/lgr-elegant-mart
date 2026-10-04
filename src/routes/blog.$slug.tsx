import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ArrowRight, Clock3, Lightbulb } from "lucide-react";
import { absUrl } from "@/lib/seo";
import { getArticle } from "@/data/articles";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const article = getArticle(params.slug);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return { meta: [{ title: "مطلب یافت نشد" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} | مجله گروه لشگری`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.excerpt },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:url", content: absUrl(`/blog/${params.slug}`) },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: absUrl(`/blog/${params.slug}`) }],
    };
  },
  component: ArticlePage,
  notFoundComponent: ArticleNotFound,
});

function ArticleNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-xl font-black">این مطلب پیدا نشد</h1>
      <Link
        to="/blog"
        className="mt-4 inline-block rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-brand-foreground"
      >
        بازگشت به مجله
      </Link>
    </div>
  );
}

function ArticlePage() {
  const a = Route.useLoaderData();

  return (
    <article className="mx-auto max-w-3xl px-4 py-6">
      <Link
        to="/blog"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand"
      >
        <ArrowRight className="size-4" />
        مجله گروه لشگری
      </Link>

      <span className="rounded-full bg-emerald-soft px-3 py-1 text-[11px] font-bold text-emerald">
        {a.tag}
      </span>
      <h1 className="mt-3 text-2xl font-black leading-9 sm:text-3xl">{a.title}</h1>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Clock3 className="size-3.5" />
        <span className="num">{a.readMinutes.toLocaleString("fa-IR")} دقیقه مطالعه</span>
      </p>

      <img
        src={a.cover}
        alt={a.title}
        width={1280}
        height={720}
        className="mt-5 aspect-video w-full rounded-2xl border border-border object-cover"
      />

      <div className="mt-6 space-y-5">
        {a.blocks.map((b, i) => {
          if (b.type === "h")
            return (
              <h2 key={i} className="pt-1 text-lg font-extrabold">
                {b.text}
              </h2>
            );
          if (b.type === "p")
            return (
              <p key={i} className="text-[15px] leading-8 text-foreground/90">
                {b.text}
              </p>
            );
          if (b.type === "list")
            return (
              <ul key={i} className="space-y-2 rounded-2xl border border-border bg-card p-4">
                {b.items.map((it) => (
                  <li key={it} className="flex gap-2 text-[15px] leading-7 text-foreground/90">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
                    {it}
                  </li>
                ))}
              </ul>
            );
          if (b.type === "image")
            return (
              <figure key={i}>
                <img
                  src={b.src}
                  alt={b.alt}
                  loading="lazy"
                  width={1280}
                  height={720}
                  className="aspect-video w-full rounded-2xl border border-border object-cover"
                />
                <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                  {b.caption}
                </figcaption>
              </figure>
            );
          if (b.type === "table")
            return (
              <div key={i} className="overflow-x-auto rounded-2xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary">
                    <tr>
                      {b.head.map((h) => (
                        <th key={h} className="px-3 py-2.5 text-start font-extrabold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r) => (
                      <tr key={r[0]} className="border-t border-border">
                        {r.map((c) => (
                          <td key={c} className="px-3 py-2.5 text-muted-foreground">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          return (
            <p
              key={i}
              className="flex gap-2 rounded-2xl bg-orange-soft p-4 text-[15px] font-bold leading-7 text-foreground"
            >
              <Lightbulb className="mt-1 size-4 shrink-0 text-orange" />
              {b.text}
            </p>
          );
        })}
      </div>
    </article>
  );
}
