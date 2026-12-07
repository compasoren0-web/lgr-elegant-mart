import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessAdmin } from "./admin-access";
import { createHttpError } from "./server-errors";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
  if (error) throw new Error("بررسی مجوز مدیریت انجام نشد");
  if (!canAccessAdmin((data ?? []).map((row: { role: string }) => row.role))) {
    throw createHttpError("دسترسی مدیریت مجاز نیست", 403);
  }
}

export const getAdminOperations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const db = context.supabase as any;
    const [customers, orders, inventory, requests, shipments, movements, settings, reportOrders] = await Promise.all([
      db.from("profiles").select("user_id, display_name, phone, phone_verified, created_at").order("created_at", { ascending: false }).limit(500),
      db.from("orders").select("id, order_number, user_id, status, payment_status, order_channel, customer_email, subtotal_rial, discount_rial, shipping_rial, total_rial, shipping_address, created_at, profiles(display_name, phone), order_items(id, product_name, product_sku, quantity, unit_price_rial, line_total_rial)").order("created_at", { ascending: false }).limit(500),
      db.from("products").select("id, name, sku, stock, price_rial, is_published").order("stock", { ascending: true }).limit(1500),
      db.from("custom_requests").select("id, reference_code, customer_name, phone, product_title, description, budget_rial, status, admin_note, created_at").order("created_at", { ascending: false }).limit(500),
      db.from("shipments").select("id, order_id, carrier, tracking_code, status, shipped_at, delivered_at, note, orders(order_number)").order("created_at", { ascending: false }).limit(500),
      db.from("inventory_movements").select("id, product_id, change_quantity, previous_stock, new_stock, reason, reference, created_at, products(name, sku)").order("created_at", { ascending: false }).limit(100),
      db.from("store_settings").select("settings").eq("id", 1).maybeSingle(),
      db.from("orders").select("total_rial, status, payment_status, created_at").order("created_at", { ascending: false }).limit(3000),
    ]);
    const results = [customers, orders, inventory, requests, shipments, movements, settings, reportOrders];
    const failed = results.find((r) => r.error);
    if (failed) throw new Error(`دریافت اطلاعات پنل ناموفق بود: ${failed.error.message}`);
    return {
      customers: customers.data ?? [], orders: orders.data ?? [], inventory: inventory.data ?? [],
      requests: requests.data ?? [], shipments: shipments.data ?? [], movements: movements.data ?? [],
      settings: settings.data?.settings ?? {}, reportOrders: reportOrders.data ?? [],
    };
  });

export const updateAdminOrder = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["pending_payment", "confirmed", "processing", "shipped", "delivered", "cancelled"]), note: z.string().max(500).optional() }).parse(v))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase as any;
    const { data: old, error: oldError } = await db.from("orders").select("status").eq("id", data.id).single();
    if (oldError) throw new Error("سفارش پیدا نشد");
    const { error } = await db.from("orders").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("تغییر وضعیت سفارش انجام نشد");
    const history = await db.from("order_status_history").insert({ order_id: data.id, from_status: old.status, to_status: data.status, changed_by: context.userId, note: data.note ?? null });
    if (history.error) throw new Error("وضعیت سفارش تغییر کرد اما ثبت تاریخچه ناموفق بود؛ تاریخچه را بررسی کنید");
    return { success: true };
  });

export const adjustAdminInventory = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ product_id: z.string().uuid(), change_quantity: z.number().int().refine((n) => n !== 0), reason: z.string().trim().min(2).max(300), reference: z.string().max(120).optional() }).parse(v))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase as any;
    const { data: result, error } = await (context.supabase as any).rpc("admin_adjust_inventory", {
      p_product_id: data.product_id, p_change_quantity: data.change_quantity,
      p_reason: data.reason, p_reference: data.reference ?? null,
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message || "ثبت گردش انبار ناموفق بود");
    return { success: true, result };
  });

export const saveAdminShipment = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ order_id: z.string().uuid(), carrier: z.string().trim().min(2).max(100), tracking_code: z.string().trim().max(150), status: z.enum(["preparing", "shipped", "delivered", "returned"]), note: z.string().max(500).optional() }).parse(v))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase as any;
    const now = new Date().toISOString();
    const { error } = await db.from("shipments").upsert({
      order_id: data.order_id, carrier: data.carrier, tracking_code: data.tracking_code || null,
      status: data.status, note: data.note ?? null,
      shipped_at: data.status === "shipped" ? now : undefined,
      delivered_at: data.status === "delivered" ? now : undefined,
    }, { onConflict: "order_id" });
    if (error) throw new Error("ذخیره اطلاعات ارسال ناموفق بود");
    if (data.status === "shipped" || data.status === "delivered") {
      await db.from("orders").update({ status: data.status === "delivered" ? "delivered" : "shipped" }).eq("id", data.order_id);
    }
    return { success: true };
  });

export const updateAdminRequest = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["new", "reviewing", "quoted", "completed", "rejected"]), admin_note: z.string().max(2000).optional() }).parse(v))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase as any;
    const { error } = await db.from("custom_requests").update({ status: data.status, admin_note: data.admin_note ?? null }).eq("id", data.id);
    if (error) throw new Error("به‌روزرسانی درخواست ناموفق بود");
    return { success: true };
  });

export const saveAdminSettings = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ settings: z.object({ store_name: z.string().max(120), support_phone: z.string().max(30), support_email: z.string().email().or(z.literal("")), store_address: z.string().max(1000), shipping_fee_toman: z.number().int().min(0), free_shipping_threshold_toman: z.number().int().min(0), low_stock_threshold: z.number().int().min(0).max(10000), maintenance_mode: z.boolean() }) }).parse(v))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase as any;
    const { error } = await db.from("store_settings").upsert({ id: 1, settings: data.settings, updated_by: context.userId }, { onConflict: "id" });
    if (error) throw new Error("ذخیره تنظیمات ناموفق بود");
    return { success: true };
  });

export const createAdminCustomRequest = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ reference_code: z.string().max(40).optional(), customer_name: z.string().trim().min(2).max(120), phone: z.string().trim().min(5).max(30), product_title: z.string().trim().min(2).max(300), description: z.string().max(3000).optional(), budget_rial: z.number().int().min(0).nullable().optional() }).parse(v))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase as any;
    const { error } = await db.from("custom_requests").insert({ ...data, description: data.description ?? "", budget_rial: data.budget_rial ?? null });
    if (error) throw new Error("ثبت درخواست انجام نشد");
    return { success: true };
  });
