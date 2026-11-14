
import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ShieldCheck, Plus, Pencil, X, Package, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";

import {
  getAdminProducts,
  saveAdminProduct,
} from "@/lib/admin-products.functions";
import { getAdminAccess } from "@/lib/admin.functions";
import { AdminShell, type AdminSection } from "@/components/admin/AdminShell";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: async () => {
    const [access, productData] = await Promise.all([
      getAdminAccess(),
      getAdminProducts(),
    ]);
    return { ...productData, role: access.role };
  },
  head: () => ({
    meta: [
      { title: "مدیریت فروشگاه | گروه لشگری" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  errorComponent: () => (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-xl font-bold">
        دریافت اطلاعات مدیریت امکان‌پذیر نیست
      </h1>
      <Button asChild variant="outline" className="mt-4">
        <Link to="/account">حساب کاربری</Link>
      </Button>
    </section>
  ),
  component: AdminPage,
});

type ProductForm = {
  name: string;
  slug: string;
  category_id: string;
  price_toman: string;
  compare_price_toman: string;
  stock: string;
  brand: string;
  sku: string;
  description: string;
  is_published: boolean;
};

const emptyForm: ProductForm = {
  name: "",
  slug: "",
  category_id: "",
  price_toman: "",
  compare_price_toman: "",
  stock: "0",
  brand: "",
  sku: "",
  description: "",
  is_published: false,
};

function formatPrice(priceRial: number) {
  return (
    new Intl.NumberFormat("fa-IR").format(Math.round(priceRial / 10)) +
    " تومان"
  );
}

function AdminPage() {
  const { products, categories, role } = Route.useLoaderData();
  const [activeSection, setActiveSection] = useState<AdminSection>("products");
  const router = useRouter();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  function updateField<K extends keyof ProductForm>(
    key: K,
    value: ProductForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function startNewProduct() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      category_id: categories[0]?.id ?? "",
    });
    setShowForm(true);
  }

  function startEdit(product: (typeof products)[number]) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      slug: product.slug,
      category_id: product.category_id,
      price_toman: String(product.price_rial / 10),
      compare_price_toman: product.compare_at_price_rial
        ? String(product.compare_at_price_rial / 10)
        : "",
      stock: String(product.stock),
      brand: product.brand ?? "",
      sku: product.sku ?? "",
      description: product.description ?? "",
      is_published: product.is_published,
    });
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const price = Number(form.price_toman);
    const comparePrice = form.compare_price_toman
      ? Number(form.compare_price_toman)
      : null;
    const stock = Number(form.stock);

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      (comparePrice !== null &&
        (!Number.isFinite(comparePrice) || comparePrice <= 0))
    ) {
      toast.error("قیمت و موجودی را بررسی کنید");
      return;
    }

    if (!form.category_id) {
      toast.error("ابتدا یک دسته‌بندی انتخاب کنید");
      return;
    }

    setSaving(true);

    try {
      await saveAdminProduct({
        data: {
          ...(editingId ? { id: editingId } : {}),
          name: form.name,
          slug: form.slug,
          category_id: form.category_id,
          price_rial: Math.round(price * 10),
          compare_at_price_rial:
            comparePrice === null ? null : Math.round(comparePrice * 10),
          stock,
          brand: form.brand.trim() || null,
          sku: form.sku.trim() || null,
          description: form.description.trim() || null,
          is_published: form.is_published,
        },
      });

      toast.success(
        editingId ? "محصول ویرایش شد" : "محصول جدید ثبت شد",
      );

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await router.invalidate();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ذخیره محصول ناموفق بود",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      role={role}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {activeSection === "products" ? (
    <section className="mx-auto max-w-7xl py-2" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="size-7 text-brand" />
          <div>
            <h1 className="text-2xl font-bold">مدیریت فروشگاه</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              مدیریت محصولات و موجودی فروشگاه
            </p>
          </div>
        </div>

        <Button onClick={startNewProduct} disabled={categories.length === 0}>
          <Plus className="size-4" />
          افزودن محصول
        </Button>
      </div>

      {categories.length === 0 && (
        <div className="mt-6 rounded-lg border border-border p-4 text-sm text-muted-foreground">
          هنوز دسته‌بندی‌ای ثبت نشده است. برای افزودن محصول ابتدا باید
          دسته‌بندی داشته باشید.
        </div>
      )}

      {showForm && (
        <div className="mt-8 rounded-xl border border-border p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">
              {editingId ? "ویرایش محصول" : "افزودن محصول جدید"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowForm(false)}
              aria-label="بستن فرم"
            >
              <X />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm">
              نام محصول *
              <Input
                required
                minLength={2}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="نام محصول"
              />
            </label>

            <label className="grid gap-2 text-sm">
              شناسه محصول (Slug) *
              <Input
                required
                value={form.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                placeholder="product-name"
                dir="ltr"
              />
            </label>

            <label className="grid gap-2 text-sm">
              دسته‌بندی *
              <select
                required
                value={form.category_id}
                onChange={(e) => updateField("category_id", e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">انتخاب دسته‌بندی</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2 text-sm">
              برند
              <Input
                value={form.brand}
                onChange={(e) => updateField("brand", e.target.value)}
                placeholder="نام برند"
              />
            </label>

            <label className="grid gap-2 text-sm">
              قیمت فروش (تومان) *
              <Input
                required
                type="number"
                min="1"
                value={form.price_toman}
                onChange={(e) => updateField("price_toman", e.target.value)}
                placeholder="مثلاً 2500000"
                dir="ltr"
              />
            </label>

            <label className="grid gap-2 text-sm">
              قیمت قبل از تخفیف (تومان)
              <Input
                type="number"
                min="1"
                value={form.compare_price_toman}
                onChange={(e) =>
                  updateField("compare_price_toman", e.target.value)
                }
                placeholder="اختیاری"
                dir="ltr"
              />
            </label>

            <label className="grid gap-2 text-sm">
              موجودی انبار *
              <Input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => updateField("stock", e.target.value)}
                dir="ltr"
              />
            </label>

            <label className="grid gap-2 text-sm">
              کد کالا (SKU)
              <Input
                value={form.sku}
                onChange={(e) => updateField("sku", e.target.value)}
                dir="ltr"
              />
            </label>

            <label className="grid gap-2 text-sm md:col-span-2">
              توضیحات محصول
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="توضیحات محصول را وارد کنید"
              />
            </label>

            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) =>
                  updateField("is_published", e.target.checked)
                }
                className="size-4"
              />
              انتشار محصول در فروشگاه
            </label>

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "در حال ذخیره..." : "ذخیره محصول"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                انصراف
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-xl border border-border">
        <div className="flex items-center gap-2 border-b border-border p-4">
          <Package className="size-5" />
          <h2 className="font-bold">فهرست محصولات</h2>
          <span className="text-sm text-muted-foreground">
            ({products.length} محصول)
          </span>
        </div>

        {products.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            هنوز محصولی ثبت نشده است.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-3 text-right">تصویر</th>
                  <th className="p-3 text-right">نام محصول</th>
                  <th className="p-3 text-right">دسته‌بندی</th>
                  <th className="p-3 text-right">قیمت</th>
                  <th className="p-3 text-right">موجودی</th>
                  <th className="p-3 text-right">وضعیت</th>
                  <th className="p-3 text-right">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const category = categories.find(
                    (item) => item.id === product.category_id,
                  );

                  return (
                    <tr key={product.id} className="border-t border-border">
                      <td className="p-3">
                        {product.product_images?.[0]?.url ? (
                          <img
                            src={product.product_images[0].url}
                            alt={product.product_images[0].alt ?? product.name}
                            loading="lazy"
                            className="size-14 rounded-lg border border-border bg-muted object-contain"
                          />
                        ) : (
                          <div className="grid size-14 place-items-center rounded-lg border border-dashed border-border bg-muted text-[10px] text-muted-foreground">
                            بدون تصویر
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-medium">{product.name}</td>
                      <td className="p-3">{category?.name ?? "—"}</td>
                      <td className="p-3 whitespace-nowrap">
                        {formatPrice(product.price_rial)}
                      </td>
                      <td className="p-3">{product.stock}</td>
                      <td className="p-3">
                        {product.is_published ? (
                          <span className="text-green-600">منتشر شده</span>
                        ) : (
                          <span className="text-muted-foreground">
                            پیش‌نویس
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(product)}
                        >
                          <Pencil className="size-4" />
                          ویرایش
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Button asChild variant="outline">
          <Link to="/account">بازگشت به حساب کاربری</Link>
        </Button>
      </div>
    </section>
      ) : (
        <section className="mx-auto max-w-5xl" dir="rtl">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
              <LayoutDashboard className="size-6" />
            </div>
            <p className="text-sm font-semibold text-slate-500">LGR Bazaar / پنل مدیریت</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              {activeSection === "dashboard" ? "داشبورد مدیریتی" : "این بخش در حال آماده‌سازی است"}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              پوسته و منوی مدیریت آماده شده است. قابلیت‌های این بخش طبق نقشه راه پروژه، در مراحل بعدی توسعه داده می‌شوند.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              در برنامه توسعه قرار دارد
            </div>
          </div>
        </section>
      )}
    </AdminShell>
  );
}
