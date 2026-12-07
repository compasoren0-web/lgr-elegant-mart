import { createServerFn } from "@tanstack/react-start";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db.server";
import { categories, products, productImages } from "../../drizzle/schema";

export const getStoreCatalog = createServerFn({ method: "GET" }).handler(
  async () => {
    const [categoryRows, productRows] = await Promise.all([
      db
        .select()
        .from(categories)
        .where(eq(categories.isPublished, true))
        .orderBy(asc(categories.sortOrder), asc(categories.name)),

      db
        .select()
        .from(products)
        .where(eq(products.isPublished, true))
        .orderBy(
          asc(products.displayOrder),
          desc(products.createdAt),
          asc(products.id)
        ),
    ]);

    const imageRows = productRows.length
      ? await db
          .select()
          .from(productImages)
          .where(inArray(
            productImages.productId,
            productRows.map((product) => product.id)
          ))
          .orderBy(asc(productImages.sortOrder))
      : [];

    const imagesByProduct = new Map<string, typeof imageRows>();

    for (const image of imageRows) {
      const current = imagesByProduct.get(image.productId) ?? [];
      current.push(image);
      imagesByProduct.set(image.productId, current);
    }

    return {
      categories: categoryRows.map((category) => ({
        id: category.id,
        parent_id: category.parentId,
        name: category.name,
        slug: category.slug,
        image_url: category.imageUrl,
        sort_order: category.sortOrder,
        is_published: category.isPublished,
      })),

      products: productRows.map((product) => ({
        id: product.id,
        category_id: product.categoryId,
        slug: product.slug,
        sku: product.sku,
        name: product.name,
        brand: product.brand,
        description: product.description,
        specs: product.specs,
        price_rial: product.priceRial,
        compare_at_price_rial: product.compareAtPriceRial,
        stock: product.stock,
        is_published: product.isPublished,
        is_featured: product.isFeatured,
        is_best_seller: product.isBestSeller,
        is_new_arrival: product.isNewArrival,
        display_order: product.displayOrder,
        created_at: product.createdAt,
        product_images: (imagesByProduct.get(product.id) ?? []).map(
          (image) => ({
            id: image.id,
            url: image.url,
            alt: image.alt,
            sort_order: image.sortOrder,
          })
        ),
      })),
    };
  }
);
