import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { products, type Product } from "@/data/catalog";

type CartLine = { slug: string; qty: number };

type StoreValue = {
  cart: CartLine[];
  wishlist: string[];
  recent: string[];
  add: (slug: string, qty?: number) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  toggleWish: (slug: string) => void;
  markViewed: (slug: string) => void;
  count: number;
  total: number;
  lines: { product: Product; qty: number }[];
};

// یک Context واحد حتی پس از بارگذاری مجدد ماژول (HMR) تا Provider و مصرف‌کننده‌ها جدا نشوند
const g = globalThis as unknown as { __lgrStoreContext?: React.Context<StoreValue | null> };
const StoreContext = (g.__lgrStoreContext ??= createContext<StoreValue | null>(null));
const KEY = "lgr-store-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoreValue>;
        setCart((parsed.cart as CartLine[]) ?? []);
        setWishlist((parsed.wishlist as string[]) ?? []);
        setRecent((parsed.recent as string[]) ?? []);
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify({ cart, wishlist, recent }));
  }, [cart, wishlist, recent, ready]);

  const add = useCallback<StoreValue["add"]>((slug, qty = 1) => {
    setCart((prev) =>
      prev.some((l) => l.slug === slug)
        ? prev.map((l) => (l.slug === slug ? { ...l, qty: l.qty + qty } : l))
        : [...prev, { slug, qty }],
    );
  }, []);
  const remove = useCallback<StoreValue["remove"]>((slug) => {
    setCart((prev) => prev.filter((l) => l.slug !== slug));
  }, []);
  const setQty = useCallback<StoreValue["setQty"]>((slug, qty) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => l.slug !== slug)
        : prev.map((l) => (l.slug === slug ? { ...l, qty } : l)),
    );
  }, []);
  const clear = useCallback(() => setCart([]), []);
  const toggleWish = useCallback<StoreValue["toggleWish"]>((slug) => {
    setWishlist((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }, []);
  const markViewed = useCallback<StoreValue["markViewed"]>((slug) => {
    setRecent((prev) =>
      prev[0] === slug ? prev : [slug, ...prev.filter((s) => s !== slug)].slice(0, 10),
    );
  }, []);

  const value = useMemo<StoreValue>(() => {
    const lines = cart
      .map((l) => {
        const product = products.find((p) => p.slug === l.slug);
        return product ? { product, qty: l.qty } : null;
      })
      .filter((x): x is { product: Product; qty: number } => x !== null);

    return {
      cart,
      wishlist,
      recent,
      lines,
      count: cart.reduce((s, l) => s + l.qty, 0),
      total: lines.reduce((s, l) => s + l.product.price * l.qty, 0),
      add,
      remove,
      setQty,
      clear,
      toggleWish,
      markViewed,
    };
  }, [cart, wishlist, recent, add, remove, setQty, clear, toggleWish, markViewed]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
