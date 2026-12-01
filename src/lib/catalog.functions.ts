import { createServerFn } from "@tanstack/react-start";
import { getDbClient } from "@/lib/db.server";

export const getPublicCatalog = createServerFn({ method: "GET" })
  .handler(async () => {
    const sql = getDbClient();

    const [categoryRows, productRows] = await Promise.all([
      sql`
        SELECT id, parent_id, name, slug, image_url, sort_order, is_published
        FROM categories
        WHERE is_published = true
        ORDER BY sort_order ASC, name ASC
      `,
      sql`
        SELECT
          p.id, p.category_id, p.slug, p.sku, p.name, p.brand,
          p.description, p.specs, p.price_rial, p.compare_at_price_rial,
          p.stock, p.is_published, p.is_featured, p.is_best_seller,
          p.is_new_arrival, p.display_order, p.created_at,
          COALESCE(
            json_agg(
              json_build_object(
                'id', pi.id,
                'url', pi.url,
                'alt', pi.alt,
                'sort_order', pi.sort_order
              ) ORDER BY pi.sort_order ASC
            ) FILTER (WHERE pi.id IS NOT NULL),
            '[]'::json
          ) AS product_images
        FROM products p
        LEFT JOIN product_images pi ON pi.product_id = p.id
        WHERE p.is_published = true
        GROUP BY p.id
        ORDER BY p.display_order ASC, p.created_at DESC
      `,
    ]);

    return {
      categories: categoryRows,
      products: productRows,
    };
  });
