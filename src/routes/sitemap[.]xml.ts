import { createFileRoute } from "@tanstack/react-router";
import { articles } from "@/data/articles";
import { SITE_URL } from "@/lib/seo";

function urlEntry(path: string, priority: string, changefreq: string) {
  return `  <url>\n    <loc>${SITE_URL}${path}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const [categoryResult, productResult] = await Promise.all([
            supabaseAdmin.from("categories").select("slug").eq("is_published", true).is("parent_id", null),
            supabaseAdmin.from("products").select("slug").eq("is_published", true),
          ]);
          if (categoryResult.error || productResult.error) throw new Error("Could not load public catalog");

          const entries = [
            urlEntry("/", "1.0", "daily"),
            urlEntry("/categories", "0.8", "weekly"),
            urlEntry("/installments", "0.7", "monthly"),
            urlEntry("/blog", "0.6", "weekly"),
            ...articles.map((a) => urlEntry(`/blog/${a.slug}`, "0.6", "monthly")),
            ...(categoryResult.data ?? []).map((c) => urlEntry(`/category/${c.slug}`, "0.8", "daily")),
            ...(productResult.data ?? []).map((p) => urlEntry(`/product/${p.slug}`, "0.7", "weekly")),
          ];
          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
          return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300" } });
        } catch (error) {
          console.error("[Sitemap] Database catalog read failed", error);
          return new Response("Sitemap temporarily unavailable", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
        }
      },
    },
  },
});
