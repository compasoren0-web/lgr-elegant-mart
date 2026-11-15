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
