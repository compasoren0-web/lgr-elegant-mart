
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessAdmin } from "./admin-access";
import { createHttpError } from "./server-errors";

async function verifyAdmin(context: {
  supabase: any;
  userId: string;
}) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId);

  if (error) {
    throw new Error("بررسی مجوز مدیریت انجام نشد");
  }

  const roles = (data ?? []).map((item: { role: string }) => item.role);

  if (!canAccessAdmin(roles)) {
    throw createHttpError("دسترسی مدیریت مجاز نیست", 403);
  }
}

export const getAdminProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await verifyAdmin(context);

    const [productsResult, categoriesResult] = await Promise.all([
      (async () => {
        const pageSize = 500;
        const allProducts: any[] = [];

        for (let from = 0; ; from += pageSize) {
          const { data, error } = await context.supabase
            .from("products")
            .select(
              "id, name, slug, sku, brand, category_id, price_rial, compare_at_price_rial, stock, description, specs, is_published, is_featured, is_best_seller, is_new_arrival, display_order, created_at, product_images(id, url, alt, sort_order)"
            )
            .order("created_at", { ascending: false })
            .range(from, from + pageSize - 1);

          if (error) {
            throw new Error("دریافت فهرست محصولات ناموفق بود");
          }

          allProducts.push(...(data ?? []));
          if (!data || data.length < pageSize) break;
        }

        return allProducts;
      })(),
      context.supabase
        .from("categories")
        .select("id, name, slug, parent_id, sort_order, is_published")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
    ]);

    if (categoriesResult.error) {
      throw new Error("دریافت دسته‌بندی‌ها ناموفق بود");
    }

    return {
      products: productsResult,
      categories: categoriesResult.data ?? [],
    };
  });

const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "نام محصول باید حداقل ۲ حرف باشد"),
  slug: z.string().trim().min(1, "شناسه محصول الزامی است"),
  category_id: z.string().uuid(),
  price_rial: z.number().int().positive(),
  compare_at_price_rial: z.number().int().positive().nullable(),
  stock: z.number().int().min(0),
  brand: z.string().trim().nullable(),
  sku: z.string().trim().nullable(),
  description: z.string().trim().nullable(),
  specs: z.any().optional(),
  is_featured: z.boolean().optional(),
  is_best_seller: z.boolean().optional(),
  is_new_arrival: z.boolean().optional(),
  display_order: z.number().int().min(0).optional(),
  is_published: z.boolean(),
  image_urls: z.array(z.string().trim().url()).optional(),
  clear_images: z.boolean().optional(),
});

export const saveAdminProduct = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => productSchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await verifyAdmin(context);

    const { id, image_urls, clear_images, ...productData } = data;

    const result = id
      ? await context.supabase
          .from("products")
          .update(productData)
          .eq("id", id)
          .select("id")
          .single()
      : await context.supabase
          .from("products")
          .insert(productData)
          .select("id")
          .single();

    if (result.error) {
      throw new Error("ذخیره محصول انجام نشد. شناسه محصول یا دسته‌بندی را بررسی کنید.");
    }

    // Product images are normalized in product_images and ordered by sort_order.
    // An empty array preserves existing images; a non-empty array replaces the ordered set.
    if (clear_images || (image_urls && image_urls.length > 0)) {
      const productId = result.data.id;
      const { data: currentImages, error: imageLookupError } = await context.supabase
        .from("product_images")
        .select("id, sort_order")
        .eq("product_id", productId)
        .order("sort_order", { ascending: true });
      if (imageLookupError) throw new Error("بررسی تصاویر محصول انجام نشد");

      if (clear_images) {
        const ids = (currentImages ?? []).map((image: { id: string }) => image.id);
        if (ids.length) {
          const { error: clearError } = await context.supabase.from("product_images").delete().in("id", ids);
          if (clearError) throw new Error("حذف تصاویر محصول انجام نشد");
        }
      }

      for (let index = 0; !clear_images && index < (image_urls ?? []).length; index += 1) {
        const current = (currentImages ?? [])[index];
        const imageResult = current
          ? await context.supabase.from("product_images").update({ url: image_urls[index]!, alt: data.name, sort_order: index }).eq("id", current.id)
          : await context.supabase.from("product_images").insert({ product_id: productId, url: image_urls[index]!, alt: data.name, sort_order: index });
        if (imageResult.error) throw new Error("ذخیره تصاویر محصول انجام نشد؛ مجوز دسترسی تصاویر را بررسی کنید");
      }

      const extraImages = clear_images ? [] : (currentImages ?? []).slice((image_urls ?? []).length);
      if (extraImages.length) {
        const { error: deleteImagesError } = await context.supabase
          .from("product_images")
          .delete()
          .in("id", extraImages.map((image: { id: string }) => image.id));
        if (deleteImagesError) throw new Error("حذف تصاویر اضافی محصول انجام نشد");
      }
    }

    return { success: true, id: result.data.id };
  });


const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "نام دسته‌بندی باید حداقل ۲ حرف باشد").max(200),
  slug: z.string().trim().min(1, "شناسه دسته‌بندی الزامی است").max(200),
  parent_id: z.string().uuid().nullable(),
  sort_order: z.number().int().min(0),
  is_published: z.boolean(),
});

export const saveAdminCategory = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => categorySchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await verifyAdmin(context);
    if (data.id && data.parent_id === data.id) {
      throw new Error("یک دسته‌بندی نمی‌تواند والد خودش باشد");
    }
    if (data.id && data.parent_id) {
      const { data: categoryRows, error: hierarchyError } = await context.supabase
        .from("categories")
        .select("id, parent_id");
      if (hierarchyError) throw new Error("بررسی ساختار دسته‌بندی‌ها انجام نشد");
      const parentById = new Map(
        (categoryRows ?? []).map((row: { id: string; parent_id: string | null }) => [row.id, row.parent_id]),
      );
      const visited = new Set<string>();
      let currentId: string | null = data.parent_id;
      while (currentId) {
        if (currentId === data.id || visited.has(currentId)) {
          throw new Error("انتخاب این والد باعث ایجاد چرخه در دسته‌بندی‌ها می‌شود");
        }
        visited.add(currentId);
        currentId = parentById.get(currentId) ?? null;
      }
    }
    const { id, ...categoryData } = data;
    const result = id
      ? await context.supabase.from("categories").update(categoryData).eq("id", id).select("id").single()
      : await context.supabase.from("categories").insert(categoryData).select("id").single();
    if (result.error) {
      if (result.error.code === "23505") throw new Error("این شناسه دسته‌بندی قبلاً استفاده شده است");
      throw new Error("ذخیره دسته‌بندی انجام نشد؛ اطلاعات را بررسی کنید");
    }
    return { success: true, id: result.data.id };
  });

export const deleteAdminCategory = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await verifyAdmin(context);
    const result = await context.supabase.from("categories").delete().eq("id", data.id);
    if (result.error) {
      if (result.error.code === "23503") {
        throw new Error("این دسته‌بندی به محصول یا دسته‌بندی دیگری متصل است؛ ابتدا ارتباط‌ها را تغییر دهید");
      }
      throw new Error("حذف دسته‌بندی انجام نشد");
    }
    return { success: true };
  });

export const deleteAdminProduct = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await verifyAdmin(context);
    const result = await context.supabase.from("products").delete().eq("id", data.id);
    if (result.error) throw new Error("حذف محصول انجام نشد");
    return { success: true };
  });
