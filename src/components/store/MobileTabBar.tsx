import { Link } from "@tanstack/react-router";
import { Grid2x2, Heart, Home, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/lib/store";

export function MobileTabBar() {
  const { count, wishlist } = useStore();
  const active = {
    className:
      "flex flex-col items-center gap-1 text-brand [&_svg]:fill-brand [&_svg]:stroke-brand",
  };
  const base = "flex flex-col items-center gap-1 text-muted-foreground";

  return (
    <nav
      aria-label="ناوبری موبایل"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="grid grid-cols-5 py-2 text-[11px] font-bold">
        <Link to="/" className={base} activeOptions={{ exact: true }} activeProps={active}>
          <Home className="size-5" />
          خانه
        </Link>
        <Link to="/categories" className={base} activeProps={active}>
          <Grid2x2 className="size-5" />
          دسته‌ها
        </Link>
        <Link to="/cart" className={base} activeProps={active}>
          <span className="relative">
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="num absolute -top-1.5 -end-2 grid size-4 place-items-center rounded-full bg-orange text-[9px] text-orange-foreground">
                {count.toLocaleString("fa-IR")}
              </span>
            )}
          </span>
          سبد خرید
        </Link>
        <Link to="/wishlist" className={base} activeProps={active}>
          <span className="relative">
            <Heart className="size-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -end-2 size-2 rounded-full bg-orange" />
            )}
          </span>
          علاقه‌مندی
        </Link>
        <Link to="/account" className={base} activeProps={active}>
          <User className="size-5" />
          حساب من
        </Link>
      </div>
    </nav>
  );
}
