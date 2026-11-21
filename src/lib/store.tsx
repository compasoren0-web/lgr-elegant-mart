import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product, Category } from "@/data/catalog";
import { formatPrice } from "@/lib/catalog-utils";
import { supabase } from "@/integrations/supabase/client";

type CartLine = { slug: string; qty: number };
type StoreValue = {
  cart: CartLine[]; wishlist: string[]; recent: string[];
  add: (slug: string, qty?: number) => void; remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void; clear: () => void;
  toggleWish: (slug: string) => void; markViewed: (slug: string) => void;
  count: number; total: number; lines: { product: Product; qty: number }[];
  products: Product[]; categories: Category[]; featured: Product[];
  bestSellers: Product[]; newArrivals: Product[]; flashSales: Product[];
  catalogLoading: boolean; catalogError: string | null; refreshCatalog: () => Promise<void>;
};

const g = globalThis as unknown as { __lgrStoreContext?: React.Context<StoreValue | null> };
const StoreContext = (g.__lgrStoreContext ??= createContext<StoreValue | null>(null));
const KEY = "lgr-store-v1";

function mapCatalog(categoryRows: any[], productRows: any[]) {
  const categoryById = new Map(categoryRows.map((c) => [c.id, c]));
  const topRows = categoryRows.filter((c) => !c.parent_id && c.is_published);
  const mappedCategories: Category[] = topRows.map((c) => {
    return {
      slug: c.slug,
      title: c.name,
      tagline: `محصولات ${c.name}`,
      image: c.image_url || "/placeholder.svg",
      children: categoryRows
        .filter((child) => child.parent_id === c.id && child.is_published)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((child) => ({ slug: child.slug, title: child.name })),
    };
  });

  const mappedProducts: Product[] = productRows.map((p) => {
    const ownCategory = categoryById.get(p.category_id);
    const parent = ownCategory?.parent_id ? categoryById.get(ownCategory.parent_id) : null;
    const root = parent ?? ownCategory;
    const images = [...(p.product_images ?? [])].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const price = Math.round(Number(p.price_rial ?? 0) / 10);
    const compare = p.compare_at_price_rial == null ? undefined : Math.round(Number(p.compare_at_price_rial) / 10);
    const rawSpecs = p.specs;
    const specs = Array.isArray(rawSpecs)
      ? rawSpecs.map((s: any) => ({ label: String(s.label ?? s.name ?? ""), value: String(s.value ?? "") })).filter((s: any) => s.label)
      : rawSpecs && typeof rawSpecs === "object"
        ? Object.entries(rawSpecs).map(([label, value]) => ({ label, value: String(value ?? "") }))
        : [];
    return {
      slug: p.slug,
      title: p.name,
      brand: p.brand ?? "",
      category: root?.slug ?? ownCategory?.slug ?? "",
      sub: parent && ownCategory ? ownCategory.slug : "",
      price,
      ...(compare && compare > price ? { oldPrice: compare } : {}),
      rating: 0,
      reviews: 0,
      image: images[0]?.url || ownCategory?.image_url || root?.image_url || "/placeholder.svg",
      images: images.map((image: any) => image.url).filter(Boolean),
      badges: [
        ...(compare && compare > price ? ["تخفیف"] : []),
        ...(p.is_featured ? ["ویژه"] : []),
        ...(p.is_best_seller ? ["پرفروش"] : []),
        ...(p.is_new_arrival ? ["جدید"] : []),
      ],
      sortOrder: Number(p.display_order ?? 0),
      stock: Number(p.stock ?? 0),
      specs,
      description: p.description ?? "",
    };
  });
  return { categories: mappedCategories, products: mappedProducts };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const client = supabase as any;
      const [categoryResult, productRows] = await Promise.all([
        client.from("categories").select("id,parent_id,name,slug,image_url,sort_order,is_published").eq("is_published", true).order("sort_order", { ascending: true }).order("name", { ascending: true }),
        (async () => {
          const pageSize = 500;
          const allProducts: any[] = [];
          for (let from = 0; ; from += pageSize) {
            const { data, error } = await client
              .from("products")
              .select("id,category_id,slug,sku,name,brand,description,specs,price_rial,compare_at_price_rial,stock,is_published,is_featured,is_best_seller,is_new_arrival,display_order,created_at,product_images(id,url,alt,sort_order)")
              .eq("is_published", true)
              .order("display_order", { ascending: true })
              .order("created_at", { ascending: false })
              .order("id", { ascending: true })
              .range(from, from + pageSize - 1);
            if (error) throw error;
            allProducts.push(...(data ?? []));
            if (!data || data.length < pageSize) break;
          }
          return allProducts;
        })(),
      ]);
      if (categoryResult.error) throw categoryResult.error;
      const mapped = mapCatalog(categoryResult.data ?? [], productRows);
      setCategories(mapped.categories);
      setProducts(mapped.products);
    } catch (error) {
      console.error("[Store catalog] database read failed", error);
      setCatalogError(error instanceof Error ? error.message : "دریافت کاتالوگ از پایگاه داده ناموفق بود");
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoreValue>;
        setCart((parsed.cart as CartLine[]) ?? []);
        setWishlist((parsed.wishlist as string[]) ?? []);
        setRecent((parsed.recent as string[]) ?? []);
      }
    } catch { /* ignore corrupt local state */ }
    setReady(true);
    void refreshCatalog();
    const refresh = () => void refreshCatalog();
    window.addEventListener("lgr:catalog-refresh", refresh);
    const poll = window.setInterval(refresh, 30_000);
    return () => {
      window.removeEventListener("lgr:catalog-refresh", refresh);
      window.clearInterval(poll);
    };
  }, [refreshCatalog]);

  useEffect(() => {
    if (!products.length) return;
    const stockBySlug = new Map<string, number>(products.map((product): [string, number] => [product.slug, product.stock]));
    setCart((prev) => prev
      .map((line) => ({ ...line, qty: Math.min(line.qty, stockBySlug.get(line.slug) ?? 0) }))
      .filter((line) => line.qty > 0));
  }, [products]);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ cart, wishlist, recent }));
  }, [cart, wishlist, recent, ready]);

  const add = useCallback<StoreValue["add"]>((slug, qty = 1) => {
    const product = products.find((item) => item.slug === slug);
    if (!product || product.stock <= 0) return;
    setCart((prev) => {
      const current = prev.find((line) => line.slug === slug)?.qty ?? 0;
      const nextQty = Math.min(product.stock, current + Math.max(1, qty));
      return prev.some((line) => line.slug === slug)
        ? prev.map((line) => line.slug === slug ? { ...line, qty: nextQty } : line)
        : [...prev, { slug, qty: nextQty }];
    });
  }, [products]);
  const remove = useCallback<StoreValue["remove"]>((slug) => setCart((prev) => prev.filter((l) => l.slug !== slug)), []);
  const setQty = useCallback<StoreValue["setQty"]>((slug, qty) => {
    const product = products.find((item) => item.slug === slug);
    setCart((prev) => qty <= 0 || !product || product.stock <= 0
      ? prev.filter((line) => line.slug !== slug)
      : prev.map((line) => line.slug === slug ? { ...line, qty: Math.min(product.stock, qty) } : line));
  }, [products]);
  const clear = useCallback(() => setCart([]), []);
  const toggleWish = useCallback<StoreValue["toggleWish"]>((slug) => setWishlist((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]), []);
  const markViewed = useCallback<StoreValue["markViewed"]>((slug) => setRecent((prev) => prev[0] === slug ? prev : [slug, ...prev.filter((s) => s !== slug)].slice(0, 10)), []);

  const featured = useMemo(() => products.filter((p) => p.badges?.includes("ویژه")).slice(0, 12), [products]);
  const bestSellers = useMemo(() => products.filter((p) => p.badges?.includes("پرفروش")).slice(0, 12), [products]);
  const newArrivals = useMemo(() => products.filter((p) => p.badges?.includes("جدید")).slice(0, 12), [products]);
  const flashSales = useMemo(() => categories.map((c) => products.filter((p) => p.category === c.slug && p.oldPrice).sort((a, b) => (b.oldPrice! - b.price) / b.oldPrice! - (a.oldPrice! - a.price) / a.oldPrice!)[0]).filter((p): p is Product => Boolean(p)), [categories, products]);
  const value = useMemo<StoreValue>(() => {
    const lines = cart.map((l) => { const product = products.find((p) => p.slug === l.slug); return product ? { product, qty: l.qty } : null; }).filter((x): x is { product: Product; qty: number } => x !== null);
    return { cart, wishlist, recent, lines, count: lines.reduce((s, l) => s + l.qty, 0), total: lines.reduce((s, l) => s + l.product.price * l.qty, 0), add, remove, setQty, clear, toggleWish, markViewed, products, categories, featured, bestSellers, newArrivals, flashSales, catalogLoading, catalogError, refreshCatalog };
  }, [cart, wishlist, recent, add, remove, setQty, clear, toggleWish, markViewed, products, categories, featured, bestSellers, newArrivals, flashSales, catalogLoading, catalogError, refreshCatalog]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export { formatPrice };
