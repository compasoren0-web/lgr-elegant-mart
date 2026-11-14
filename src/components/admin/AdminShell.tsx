import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Tags,
  Truck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

export type AdminSection =
  | "dashboard"
  | "products"
  | "categories"
  | "customers"
  | "orders"
  | "inventory"
  | "requests"
  | "reports"
  | "settings";

type AdminShellProps = {
  role: "owner" | "admin";
  activeSection: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  children: ReactNode;
};

type NavigationItem = {
  id: AdminSection;
  label: string;
  icon: LucideIcon;
  group: "main" | "management" | "system";
};

const navigationItems: NavigationItem[] = [
  { id: "dashboard", label: "داشبورد", icon: LayoutDashboard, group: "main" },
  { id: "products", label: "محصولات", icon: Package, group: "management" },
  { id: "categories", label: "دسته‌بندی‌ها", icon: Tags, group: "management" },
  { id: "customers", label: "مشتریان", icon: Users, group: "management" },
  { id: "orders", label: "سفارش‌ها", icon: ShoppingCart, group: "management" },
  { id: "inventory", label: "انبار و ارسال", icon: Truck, group: "management" },
  { id: "requests", label: "درخواست‌های سفارشی", icon: ClipboardList, group: "management" },
  { id: "reports", label: "گزارش‌های فروش", icon: BarChart3, group: "system" },
  { id: "settings", label: "تنظیمات", icon: Settings, group: "system" },
];

const groupTitles: Record<NavigationItem["group"], string> = {
  main: "نمای کلی",
  management: "مدیریت فروشگاه",
  system: "سایر بخش‌ها",
};

export function AdminShell({
  role,
  activeSection,
  onSectionChange,
  children,
}: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeItem = navigationItems.find((item) => item.id === activeSection);
  const roleLabel = role === "owner" ? "مالک اصلی فروشگاه" : "مدیر فروشگاه";

  function selectSection(section: AdminSection) {
    onSectionChange(section);
    setMobileMenuOpen(false);
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-100">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-white text-slate-950">
          <Store className="size-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold tracking-tight">LGR Bazaar</p>
          <p className="mt-1 text-xs text-slate-400">مدیریت فروشگاه</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="ms-auto rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="بستن منو"
        >
          <X className="size-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6" aria-label="منوی مدیریت">
        {(["main", "management", "system"] as const).map((group) => {
          const items = navigationItems.filter((item) => item.group === group);
          return (
            <div key={group}>
              <p className="mb-2 px-3 text-[11px] font-bold tracking-wide text-slate-500">
                {groupTitles[group]}
              </p>
              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSection(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-right text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-white text-slate-950 shadow-sm"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon className="size-[18px] shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {isActive && <span className="size-1.5 rounded-full bg-slate-950" />}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-white/5 p-3">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
              <ShieldRoleIcon />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{roleLabel}</p>
              <p className="mt-1 text-[11px] text-slate-400">دسترسی تأییدشده</p>
            </div>
          </div>
        </div>
        <Link
          to="/"
          className="mt-3 flex items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span>بازگشت به فروشگاه</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-[270px] lg:block">
        {sidebar}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="بستن منو"
          />
          <aside className="absolute inset-y-0 right-0 w-[min(86vw,300px)] shadow-2xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:pr-[270px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="باز کردن منو"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-400">پنل مدیریت / {activeItem?.label}</p>
              <h1 className="mt-1 truncate text-base font-extrabold text-slate-900 sm:text-lg">
                {activeItem?.label ?? "مدیریت فروشگاه"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
              {roleLabel}
            </span>
            <div className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
              {role === "owner" ? "م" : "د"}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function ShieldRoleIcon() {
  return <Boxes className="size-5" />;
}

