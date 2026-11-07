import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessAdmin } from "./admin-access";

export const getAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("user_roles")
      .select("role").eq("user_id", context.userId);
    if (error) throw new Error("بررسی مجوز امکان‌پذیر نیست");
    const roles = (data ?? []).map((row) => row.role);
    if (!canAccessAdmin(roles)) throw new Error("دسترسی مدیریت مجاز نیست");
    return { role: roles.includes("owner") ? "owner" : "admin" };
  });