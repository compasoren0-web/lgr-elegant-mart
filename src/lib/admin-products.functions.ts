
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessAdmin } from "./admin-access";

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
    throw new Error("دسترسی مدیریت مجاز نیست");
  }
}

export const getAdminProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await verifyAdmin(context);

    const [products, categoriesResult] = await Promise.all([
      (async () => {
        const pageSize = 500;
        const allProducts: any[] = [];

        for (let from = 0; ; from += pageSize) {
          const { data, error } = await context.supabase
            .from("products")
            .select(
              "id, name, slug, sku, brand, category_id, price_rial, compare_at_price_rial, stock, description, is_published, created_at, product_images(id, url, alt, sort_order)"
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
        .select("id, name")
        .order("name", { ascending: true }),
    ]);

    if (categoriesResult.error) {
      throw new Error("دریافت دسته‌بندی‌ها ناموفق بود");
    }

    return {
      products,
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
  is_published: z.boolean(),
});

export const saveAdminProduct = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => productSchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await verifyAdmin(context);

    const { id, ...productData } = data;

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

    return { success: true, id: result.data.id };
  });
