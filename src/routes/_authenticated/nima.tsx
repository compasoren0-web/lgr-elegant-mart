
import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  ShieldCheck,
  Plus,
  Pencil,
  X,
  Package,
  LayoutDashboard,
  Users,
  ShoppingCart,
  AlertTriangle,
  ArrowLeft,
  Trash2,
  Tags,
  Search,
  ImagePlus,
  Upload,
  Link2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAdminProducts,
  saveAdminProduct,
  deleteAdminProduct,
  saveAdminCategory,
  deleteAdminCategory,
} from "@/lib/admin-products.functions";
import { getAdminAccess } from "@/lib/admin.functions";
import { getAdminDashboard } from "@/lib/admin-dashboard.functions";
import { AdminShell, type AdminSection } from "@/components/admin/AdminShell";
import { AdminOperations } from "@/components/admin/AdminOperations";
import { supabase } from "@/integrations/supabase/client";
import { importAdminProductImage } from "@/lib/admin-product-images.functions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/nima")({
  loader: async () => {
    const [access, productData, dashboardData] = await Promise.all([
      getAdminAccess(),
      getAdminProducts(),
      getAdminDashboard(),
    ]);
    return { ...productData, ...dashboardData, role: access.role };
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

type CategoryForm = {
  name: string;
  slug: string;
  parent_id: string;
  sort_order: string;
  is_published: boolean;
};

const emptyCategoryForm: CategoryForm = {
  name: "",
  slug: "",
  parent_id: "",
  sort_order: "0",
  is_published: false,
};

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
  image_urls: string;
  specs_json: string;
  clear_images: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  display_order: string;
  is_published: boolean;
};

const PRODUCT_IMAGE_BUCKET = "lgr-product-images";
const MAX_PRODUCT_IMAGE_SIZE = 8 * 1024 * 1024;
const ALLOWED_PRODUCT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;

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
  image_urls: "",
  specs_json: "{}",
  clear_images: false,
  is_featured: false,
  is_best_seller: false,
  is_new_arrival: false,
  display_order: "0",
  is_published: false,
};

function formatPrice(priceRial: number) {
  return (
    new Intl.NumberFormat("fa-IR").format(Math.round(priceRial / 10)) +
    " تومان"
  );
}

type DashboardData = Awaited<ReturnType<typeof getAdminDashboard>>;

function formatDashboardDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatDashboardPrice(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(Math.round(value / 10))} تومان`;
}

const orderStatusLabels: Record<string, string> = {
  pending_payment: "در انتظار پرداخت",
  confirmed: "تأیید شده",
  processing: "در حال پردازش",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
};

function DashboardOverview({
  totalProducts,
  publishedProducts,
  totalUsers,
  totalOrders,
  recentOrders,
  lowStockProducts,
  onSectionChange,
}: DashboardData & {
  onSectionChange: (section: AdminSection) => void;
}) {
  const stats = [
    { label: "کل محصولات", value: totalProducts, icon: Package, note: `${publishedProducts} محصول منتشرشده` },
    { label: "کل سفارش‌ها", value: totalOrders, icon: ShoppingCart, note: "تمام سفارش‌های ثبت‌شده" },
    { label: "کاربران ثبت‌نام‌شده", value: totalUsers, icon: Users, note: "بر اساس پروفایل‌های ثبت‌شده" },
    { label: "محصولات منتشرشده", value: publishedProducts, icon: LayoutDashboard, note: "قابل نمایش در فروشگاه" },
  ];

  return (
    <section className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">LGR Bazaar</p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">نمای کلی فروشگاه</h2>
          <p className="mt-2 text-sm text-slate-500">خلاصه وضعیت فروشگاه بر اساس اطلاعات ثبت‌شده در پایگاه داده</p>
        </div>
        <Button variant="outline" onClick={() => onSectionChange("products")}>
          مدیریت محصولات <ArrowLeft className="me-2 size-4" />
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">{item.label}</span>
                <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <Icon className="size-5" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-extrabold tabular-nums text-slate-900">
                {new Intl.NumberFormat("fa-IR").format(item.value)}
              </p>
              <p className="mt-2 text-xs text-slate-500">{item.note}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h3 className="font-bold text-slate-900">آخرین سفارش‌ها</h3>
              <p className="mt-1 text-xs text-slate-500">پنج سفارش اخیر ثبت‌شده</p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onSectionChange("orders")}>همه سفارش‌ها</Button>
          </div>
          {recentOrders.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">هنوز سفارشی ثبت نشده است.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-3 text-right font-medium">شماره سفارش</th>
                    <th className="p-3 text-right font-medium">مبلغ</th>
                    <th className="p-3 text-right font-medium">وضعیت</th>
                    <th className="p-3 text-right font-medium">تاریخ</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-t border-slate-100">
                      <td className="p-3 font-semibold">{order.order_number}</td>
                      <td className="whitespace-nowrap p-3">{formatDashboardPrice(order.total_rial)}</td>
                      <td className="p-3">{orderStatusLabels[order.status] ?? order.status}</td>
                      <td className="whitespace-nowrap p-3 text-slate-500">{formatDashboardDate(order.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2 border-b border-slate-100 p-5">
            <AlertTriangle className="size-5 text-amber-600" />
            <div>
              <h3 className="font-bold text-slate-900">هشدار موجودی</h3>
              <p className="mt-1 text-xs text-slate-500">محصولات با موجودی ۵ عدد یا کمتر</p>
            </div>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">در حال حاضر محصول کم‌موجودی ندارید.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lowStockProducts.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{product.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{product.sku || "بدون کد کالا"}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                    {new Intl.NumberFormat("fa-IR").format(product.stock)} عدد
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-slate-100 p-3">
            <Button className="w-full" variant="outline" onClick={() => onSectionChange("inventory")}>
              مشاهده انبار
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function AdminPage() {
  const {
    products,
    categories,
    role,
    totalProducts,
    publishedProducts,
    totalUsers,
    totalOrders,
    recentOrders,
    lowStockProducts,
  } = Route.useLoaderData();
  const [activeSection, setActiveSection] = useState<AdminSection>("dashboard");
  const router = useRouter();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [remoteImageUrl, setRemoteImageUrl] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const [formScrollRequest, setFormScrollRequest] = useState(0);
  const productFormRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editingId || !showForm) return;

    productFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [editingId, showForm, formScrollRequest]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState<CategoryForm>(emptyCategoryForm);
  const [savingCategory, setSavingCategory] = useState(false);

  const normalizedProductSearch = productSearch
    .trim()
    .toLocaleLowerCase("fa-IR")
    .replace(/[ي]/g, "ی")
    .replace(/[ك]/g, "ک");
  const filteredProducts = normalizedProductSearch
    ? products.filter((product) => {
        const categoryName = categories.find(
          (category) => category.id === product.category_id,
        )?.name ?? "";
        const searchableText = [
          product.name,
          product.slug,
          product.sku ?? "",
          product.brand ?? "",
          categoryName,
        ]
          .join(" ")
          .toLocaleLowerCase("fa-IR")
          .replace(/[ي]/g, "ی")
          .replace(/[ك]/g, "ک");
        return searchableText.includes(normalizedProductSearch);
      })
    : products;

  function updateField<K extends keyof ProductForm>(
    key: K,
    value: ProductForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function addImageUrl(url: string) {
    setForm((previous) => {
      const current = previous.image_urls.split("\n").map((item) => item.trim()).filter(Boolean);
      if (!current.includes(url)) current.push(url);
      return { ...previous, image_urls: current.join("\n"), clear_images: false };
    });
  }

  async function handleLocalImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    setImageBusy(true);
    let uploaded = 0;
    try {
      for (const file of files) {
        if (!(ALLOWED_PRODUCT_IMAGE_TYPES as readonly string[]).includes(file.type)) {
          toast.error(`فرمت فایل «${file.name}» پشتیبانی نمی‌شود`);
          continue;
        }
        if (file.size > MAX_PRODUCT_IMAGE_SIZE) {
          toast.error(`حجم فایل «${file.name}» بیشتر از ۸ مگابایت است`);
          continue;
        }

        const extensionByType: Record<string, string> = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
          "image/avif": "avif",
          "image/gif": "gif",
        };
        const folder = editingId ?? "new-product";
        const objectPath = `products/${folder}/${crypto.randomUUID()}.${extensionByType[file.type]}`;
        const { data, error } = await supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .upload(objectPath, file, {
            cacheControl: "31536000",
            contentType: file.type,
            upsert: false,
          });
        if (error) throw new Error(error.message || "آپلود تصویر ناموفق بود");

        const { data: publicData } = supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .getPublicUrl(data.path);
        addImageUrl(publicData.publicUrl);
        uploaded += 1;
      }
      if (uploaded) toast.success(`${uploaded.toLocaleString("fa-IR")} تصویر در مخزن فروشگاه آپلود شد`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "آپلود تصویر ناموفق بود");
    } finally {
      setImageBusy(false);
    }
  }

  async function handleRemoteImageImport() {
    const url = remoteImageUrl.trim();
    if (!url) {
      toast.error("ابتدا نشانی تصویر را وارد کنید");
      return;
    }
    setImageBusy(true);
    try {
      const result = await importAdminProductImage({ data: { url } });
      addImageUrl(result.url);
      setRemoteImageUrl("");
      toast.success("تصویر دریافت و در مخزن فروشگاه ذخیره شد");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "انتقال تصویر ناموفق بود");
    } finally {
      setImageBusy(false);
    }
  }

  function removeImageUrl(url: string) {
    setForm((previous) => ({
      ...previous,
      image_urls: previous.image_urls.split("\n").map((item) => item.trim()).filter((item) => item && item !== url).join("\n"),
      clear_images: false,
    }));
  }

  function startNewProduct() {
    setEditingId(null);
    setRemoteImageUrl("");
    setForm({
      ...emptyForm,
      category_id: categories[0]?.id ?? "",
    });
    setShowForm(true);
  }

  function startEdit(product: (typeof products)[number]) {
    setEditingId(product.id);
    setRemoteImageUrl("");
    setFormScrollRequest((request) => request + 1);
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
      image_urls: [...(product.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((image) => image.url).join("\n"),
      specs_json: JSON.stringify(product.specs ?? {}, null, 2),
      clear_images: false,
      is_featured: product.is_featured ?? false,
      is_best_seller: product.is_best_seller ?? false,
      is_new_arrival: product.is_new_arrival ?? false,
      display_order: String(product.display_order ?? 0),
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

    let specs: unknown;
    try {
      specs = form.specs_json.trim() ? JSON.parse(form.specs_json) : {};
    } catch {
      toast.error("مشخصات فنی باید JSON معتبر باشد");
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
          specs,
          is_featured: form.is_featured,
          is_best_seller: form.is_best_seller,
          is_new_arrival: form.is_new_arrival,
          display_order: Math.max(0, Number(form.display_order) || 0),
          image_urls: form.image_urls.split("\n").map((url) => url.trim()).filter(Boolean),
          clear_images: form.clear_images,
          is_published: form.is_published,
        },
      });

      toast.success(
        editingId ? "محصول ویرایش شد" : "محصول جدید ثبت شد",
      );

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setRemoteImageUrl("");

      await router.invalidate();
      window.dispatchEvent(new Event("lgr:catalog-refresh"));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ذخیره محصول ناموفق بود",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(id: string, name: string) {
    if (!window.confirm(`محصول «${name}» حذف شود؟ این عملیات قابل بازگشت نیست.`)) return;
    try {
      await deleteAdminProduct({ data: { id } });
      toast.success("محصول حذف شد");
      await router.invalidate();
      window.dispatchEvent(new Event("lgr:catalog-refresh"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف محصول ناموفق بود");
    }
  }

  function startNewCategory() {
    setEditingCategoryId(null);
    setCategoryForm(emptyCategoryForm);
    setShowCategoryForm(true);
  }

  function startEditCategory(category: (typeof categories)[number]) {
    setEditingCategoryId(category.id);
    setCategoryForm({
      name: category.name,
      slug: category.slug,
      parent_id: category.parent_id ?? "",
      sort_order: String(category.sort_order),
      is_published: category.is_published,
    });
    setShowCategoryForm(true);
  }

  async function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sortOrder = Number(categoryForm.sort_order);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      toast.error("ترتیب نمایش باید عدد صحیح نامنفی باشد");
      return;
    }
    if (categoryForm.parent_id && categoryForm.parent_id === editingCategoryId) {
      toast.error("یک دسته‌بندی نمی‌تواند والد خودش باشد");
      return;
    }
    setSavingCategory(true);
    try {
      await saveAdminCategory({ data: {
        ...(editingCategoryId ? { id: editingCategoryId } : {}),
        name: categoryForm.name,
        slug: categoryForm.slug,
        parent_id: categoryForm.parent_id || null,
        sort_order: sortOrder,
        is_published: categoryForm.is_published,
      }});
      toast.success(editingCategoryId ? "دسته‌بندی ویرایش شد" : "دسته‌بندی ثبت شد");
      setShowCategoryForm(false);
      setEditingCategoryId(null);
      setCategoryForm(emptyCategoryForm);
      await router.invalidate();
      window.dispatchEvent(new Event("lgr:catalog-refresh"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ذخیره دسته‌بندی ناموفق بود");
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!window.confirm(`دسته‌بندی «${name}» حذف شود؟`)) return;
    try {
      await deleteAdminCategory({ data: { id } });
      toast.success("دسته‌بندی حذف شد");
      await router.invalidate();
      window.dispatchEvent(new Event("lgr:catalog-refresh"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف دسته‌بندی ناموفق بود");
    }
  }

  return (
    <AdminShell
      role={role}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {activeSection === "dashboard" ? (
        <DashboardOverview
          totalProducts={totalProducts}
          publishedProducts={publishedProducts}
          totalUsers={totalUsers}
          totalOrders={totalOrders}
          recentOrders={recentOrders}
          lowStockProducts={lowStockProducts}
          onSectionChange={setActiveSection}
        />
      ) : activeSection === "products" ? (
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
        <div ref={productFormRef} className="mt-8 scroll-mt-6 rounded-xl border border-border p-5">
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

            <section className="grid gap-4 rounded-lg border border-border p-4 md:col-span-2" aria-label="مدیریت تصاویر محصول">
              <div>
                <h3 className="flex items-center gap-2 font-semibold"><ImagePlus className="size-5" /> مدیریت تصاویر محصول</h3>
                <p className="mt-1 text-xs text-muted-foreground">تصاویر پس از افزودن در مخزن اختصاصی فروشگاه ذخیره و به محصول متصل می‌شوند. حداکثر حجم هر تصویر ۸ مگابایت است.</p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-md bg-muted/40 p-3">
                  <p className="mb-2 text-sm font-medium">۱. آپلود از کامپیوتر</p>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background p-4 text-sm hover:bg-muted/50">
                    {imageBusy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                    انتخاب تصویر از دستگاه
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple disabled={imageBusy} onChange={handleLocalImageUpload} className="sr-only" />
                  </label>
                  <p className="mt-2 text-xs text-muted-foreground">فرمت‌های مجاز: JPG، PNG، WebP، AVIF و GIF</p>
                </div>

                <div className="rounded-md bg-muted/40 p-3">
                  <p className="mb-2 text-sm font-medium">۲. انتقال تصویر از اینترنت</p>
                  <div className="flex gap-2">
                    <Input value={remoteImageUrl} onChange={(e) => setRemoteImageUrl(e.target.value)} placeholder="https://example.com/image.jpg" dir="ltr" disabled={imageBusy} />
                    <Button type="button" variant="outline" onClick={handleRemoteImageImport} disabled={imageBusy || !remoteImageUrl.trim()}>
                      {imageBusy ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />}
                      انتقال
                    </Button>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">نشانی مستقیم فایل تصویر را وارد کن؛ سیستم آن را در Storage فروشگاه ذخیره می‌کند.</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {form.image_urls.split("\n").map((url) => url.trim()).filter(Boolean).map((url, index) => (
                  <div key={`${url}-${index}`} className="overflow-hidden rounded-md border border-border">
                    <div className="aspect-square bg-muted">
                      <img src={url} alt={`تصویر ${index + 1} محصول`} className="h-full w-full object-contain" loading="lazy" />
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2">
                      <span className="min-w-0 truncate text-xs text-muted-foreground" dir="ltr">{index + 1}. {url.split("/").pop()}</span>
                      <Button type="button" size="icon" variant="ghost" className="size-8 shrink-0 text-destructive" onClick={() => removeImageUrl(url)} aria-label="حذف تصویر از محصول"><Trash2 className="size-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
              {!form.image_urls.trim() && <p className="text-sm text-muted-foreground">هنوز تصویری برای این محصول انتخاب نشده است.</p>}

              <details className="text-sm">
                <summary className="cursor-pointer font-medium">ورود یا اصلاح دستی نشانی تصاویر (پیشرفته)</summary>
                <Textarea className="mt-2" rows={3} value={form.image_urls} onChange={(e) => updateField("image_urls", e.target.value)} placeholder="هر نشانی در یک خط" dir="ltr" />
                <p className="mt-1 text-xs text-muted-foreground">برای انتقال خودکار به Storage، از بخش «انتقال تصویر از اینترنت» استفاده کن. این قسمت فقط نشانی‌ها را مستقیماً ثبت می‌کند.</p>
              </details>

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.clear_images} onChange={(e) => {
                  updateField("clear_images", e.target.checked);
                  if (e.target.checked) updateField("image_urls", "");
                }} className="size-4" />
                حذف تمام تصاویر فعلی این محصول هنگام ذخیره
              </label>
            </section>

            <label className="grid gap-2 text-sm md:col-span-2">
              توضیحات محصول
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="توضیحات محصول را وارد کنید"
              />
            </label>

            <label className="grid gap-2 text-sm md:col-span-2">
              مشخصات فنی (JSON)
              <Textarea
                rows={5}
                value={form.specs_json}
                onChange={(e) => updateField("specs_json", e.target.value)}
                placeholder={'{"توان":"۱۰۰۰ وات","رنگ":"سفید"}'}
                dir="ltr"
              />
              <span className="text-xs text-muted-foreground">مشخصات را به‌صورت کلید و مقدار JSON وارد کن؛ این اطلاعات در صفحه محصول نمایش داده می‌شوند.</span>
            </label>

            <label className="grid gap-2 text-sm">
              اولویت نمایش (عدد کمتر، بالاتر)
              <Input type="number" min="0" step="1" value={form.display_order} onChange={(e) => updateField("display_order", e.target.value)} dir="ltr" />
            </label>
            <div className="grid gap-2 text-sm md:col-span-2">
              <span className="font-medium">جایگاه نمایش در فروشگاه</span>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => updateField("is_featured", e.target.checked)} className="size-4" /> پیشنهاد ویژه</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_best_seller} onChange={(e) => updateField("is_best_seller", e.target.checked)} className="size-4" /> پرفروش</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_new_arrival} onChange={(e) => updateField("is_new_arrival", e.target.checked)} className="size-4" /> جدیدترین</label>
            </div>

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
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Package className="size-5" />
            <h2 className="font-bold">فهرست محصولات</h2>
            <span className="text-sm text-muted-foreground">
              ({new Intl.NumberFormat("fa-IR").format(filteredProducts.length)} از {new Intl.NumberFormat("fa-IR").format(products.length)} محصول)
            </span>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="جستجو نام، کد کالا، برند یا دسته‌بندی..."
              className="pr-9"
              aria-label="جستجوی محصولات"
            />
            {productSearch && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="absolute left-1 top-1/2 size-7 -translate-y-1/2"
                onClick={() => setProductSearch("")}
                aria-label="پاک کردن جستجو"
              >
                <X className="size-4" />
              </Button>
            )}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            هنوز محصولی ثبت نشده است.
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            محصولی با این عبارت پیدا نشد.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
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
                {filteredProducts.map((product) => {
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
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => startEdit(product)}>
                            <Pencil className="size-4" /> ویرایش
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteProduct(product.id, product.name)}>
                            <Trash2 className="size-4" /> حذف
                          </Button>
                        </div>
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
      ) : activeSection === "categories" ? (
        <section className="mx-auto max-w-7xl py-2" dir="rtl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Tags className="size-7 text-brand" />
              <div>
                <h2 className="text-2xl font-bold">مدیریت دسته‌بندی‌ها</h2>
                <p className="mt-1 text-sm text-muted-foreground">ایجاد، ویرایش، انتشار و مرتب‌سازی دسته‌بندی‌ها</p>
              </div>
            </div>
            <Button onClick={startNewCategory}><Plus className="size-4" /> افزودن دسته‌بندی</Button>
          </div>

          {showCategoryForm && (
            <form onSubmit={handleCategorySubmit} className="mt-6 grid gap-4 rounded-xl border border-border bg-white p-5 md:grid-cols-2">
              <div className="flex items-center justify-between md:col-span-2">
                <h3 className="font-bold">{editingCategoryId ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"}</h3>
                <Button type="button" variant="ghost" size="icon" onClick={() => setShowCategoryForm(false)} aria-label="بستن فرم"><X /></Button>
              </div>
              <label className="grid gap-2 text-sm">نام دسته‌بندی *
                <Input required minLength={2} maxLength={200} value={categoryForm.name} onChange={(e) => setCategoryForm((previous) => ({ ...previous, name: e.target.value }))} />
              </label>
              <label className="grid gap-2 text-sm">شناسه (Slug) *
                <Input required maxLength={200} dir="ltr" value={categoryForm.slug} onChange={(e) => setCategoryForm((previous) => ({ ...previous, slug: e.target.value }))} placeholder="computer-parts" />
              </label>
              <label className="grid gap-2 text-sm">دسته‌بندی والد
                <select value={categoryForm.parent_id} onChange={(e) => setCategoryForm((previous) => ({ ...previous, parent_id: e.target.value }))} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                  <option value="">بدون والد (دسته اصلی)</option>
                  {categories.filter((category) => category.id !== editingCategoryId).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm">ترتیب نمایش
                <Input type="number" min="0" step="1" dir="ltr" value={categoryForm.sort_order} onChange={(e) => setCategoryForm((previous) => ({ ...previous, sort_order: e.target.value }))} />
              </label>
              <label className="flex items-center gap-2 text-sm md:col-span-2">
                <input type="checkbox" checked={categoryForm.is_published} onChange={(e) => setCategoryForm((previous) => ({ ...previous, is_published: e.target.checked }))} className="size-4" />
                نمایش دسته‌بندی در فروشگاه
              </label>
              <div className="flex gap-2 md:col-span-2">
                <Button type="submit" disabled={savingCategory}>{savingCategory ? "در حال ذخیره..." : "ذخیره دسته‌بندی"}</Button>
                <Button type="button" variant="outline" onClick={() => setShowCategoryForm(false)}>انصراف</Button>
              </div>
            </form>
          )}

          <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white">
            {categories.length === 0 ? <p className="p-10 text-center text-sm text-muted-foreground">هنوز دسته‌بندی‌ای ثبت نشده است.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-sm">
                  <thead className="bg-muted/50"><tr><th className="p-3 text-right">نام</th><th className="p-3 text-right">شناسه</th><th className="p-3 text-right">والد</th><th className="p-3 text-right">ترتیب</th><th className="p-3 text-right">وضعیت</th><th className="p-3 text-right">عملیات</th></tr></thead>
                  <tbody>{categories.map((category) => (
                    <tr key={category.id} className="border-t border-border">
                      <td className="p-3 font-medium">{category.name}</td>
                      <td className="p-3" dir="ltr">{category.slug}</td>
                      <td className="p-3">{categories.find((item) => item.id === category.parent_id)?.name ?? "—"}</td>
                      <td className="p-3">{category.sort_order}</td>
                      <td className="p-3">{category.is_published ? <span className="text-green-600">منتشرشده</span> : <span className="text-muted-foreground">پیش‌نویس</span>}</td>
                      <td className="p-3"><div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => startEditCategory(category)}><Pencil className="size-4" /> ویرایش</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteCategory(category.id, category.name)}><Trash2 className="size-4" /> حذف</Button>
                      </div></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      ) : (
        <AdminOperations section={activeSection as Exclude<AdminSection, "dashboard" | "products" | "categories">} />
      )}
    </AdminShell>
  );
}
