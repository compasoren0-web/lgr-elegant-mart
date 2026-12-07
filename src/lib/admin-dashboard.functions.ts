import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessAdmin } from "./admin-access";
import { createHttpError } from "./server-errors";

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: roleRows, error: roleError } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);

    if (roleError) throw new Error("بررسی مجوز داشبورد انجام نشد");
    if (!canAccessAdmin((roleRows ?? []).map((row: { role: string }) => row.role))) {
      throw createHttpError("دسترسی مشاهده داشبورد مجاز نیست", 403);
    }

    const [
      productsResult,
      publishedResult,
      usersResult,
      ordersResult,
      recentOrdersResult,
      lowStockResult,
    ] = await Promise.all([
      context.supabase.from("products").select("id", { count: "exact", head: true }),
      context.supabase.from("products").select("id", { count: "exact", head: true }).eq("is_published", true),
      context.supabase.from("profiles").select("user_id", { count: "exact", head: true }),
      context.supabase.from("orders").select("id", { count: "exact", head: true }),
      context.supabase
        .from("orders")
        .select("id, order_number, status, total_rial, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      context.supabase
        .from("products")
        .select("id, name, sku, stock")
        .lte("stock", 5)
        .order("stock", { ascending: true })
        .limit(5),
    ]);

    const results = [
      productsResult,
      publishedResult,
      usersResult,
      ordersResult,
      recentOrdersResult,
      lowStockResult,
    ];
    if (results.some((result) => result.error)) {
      throw new Error("دریافت آمار داشبورد ناموفق بود. دسترسی جداول را بررسی کنید.");
    }

    return {
      totalProducts: productsResult.count ?? 0,
      publishedProducts: publishedResult.count ?? 0,
      totalUsers: usersResult.count ?? 0,
      totalOrders: ordersResult.count ?? 0,
      recentOrders: recentOrdersResult.data ?? [],
      lowStockProducts: lowStockResult.data ?? [],
    };
  });
