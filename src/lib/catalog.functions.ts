import { createServerFn } from "@tanstack/react-start";
import { getDatabase } from "./db.server";

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const db = getDatabase();

  try {
    const [categories, products, images] = await Promise.all([
      db`
        SELECT id, parent_id, name, slug, image_url, sort_order, is_published
        FROM categories
        WHERE is_published = true
        ORDER BY sort_order ASC, name ASC
      `,
      db`
        SELECT id, category_id, slug, sku, name, brand, description, specs,
               price_rial, compare_at_price_rial, stock, is_published,
               is_featured, is_best_seller, is_new_arrival, display_order, created_at
        FROM products
        WHERE is_published = true
        ORDER BY display_order ASC, created_at DESC, id ASC
      `,
      db`
        SELECT id, product_id, url, alt, sort_order
        FROM product_images
        ORDER BY product_id ASC, sort_order ASC
      `,
    ]);

    const imagesByProduct = new Map<string, typeof images>();
    for (const image of images) {
      const current = imagesByProduct.get(image.product_id) ?? [];
      current.push(image);
      imagesByProduct.set(image.product_id, current);
    }

    return {
      categories,
      products: products.map((product) => ({
        ...product,
        product_images: imagesByProduct.get(product.id) ?? [],
      })),
    };
  } catch (error) {
    console.error("[PostgreSQL catalog] read failed", error);
    throw new Error("دریافت محصولات از پایگاه داده فروشگاه ناموفق بود.");
  }
});
