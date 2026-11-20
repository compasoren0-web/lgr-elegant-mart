import type { Product } from "@/data/catalog";

export const formatPrice = (value: number) => value.toLocaleString("fa-IR");
export const discountPercent = (product: Product) =>
  product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
