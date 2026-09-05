export const SITE_URL = "https://lashgarigroup.ir";
export const SITE_NAME = "گروه لشگری";
export const SITE_NAME_EN = "Lashgari Group";

/** Absolute URL for a site path, e.g. absUrl("/cart") */
export function absUrl(path: string): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
