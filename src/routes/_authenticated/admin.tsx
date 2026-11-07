import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { getAdminAccess } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: () => getAdminAccess(),
  head: () => ({ meta: [
    { title: "مدیریت فروشگاه | گروه لشگری" },
    { name: "description", content: "حساب مدیریت فروشگاه گروه لشگری." },
    { property: "og:title", content: "مدیریت فروشگاه | گروه لشگری" },
    { property: "og:description", content: "حساب مدیریت فروشگاه گروه لشگری." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  errorComponent: () => <section className="mx-auto max-w-7xl px-4 py-10"><h1 className="text-xl font-bold">دسترسی مدیریت مجاز نیست</h1><Button asChild variant="outline" className="mt-4"><Link to="/account">حساب کاربری</Link></Button></section>,
  component: AdminPage,
});

function AdminPage() {
  const { role } = Route.useLoaderData();
  return <section className="mx-auto max-w-7xl px-4 py-10">
    <div className="flex items-center gap-3"><ShieldCheck className="size-7 text-brand" /><h1 className="text-2xl font-bold">مدیریت فروشگاه</h1></div>
    <dl className="mt-6 border-y border-border py-5"><dt className="text-sm text-muted-foreground">نقش حساب</dt><dd className="mt-2 font-bold">{role === "owner" ? "مالک اصلی فروشگاه" : "مدیر فروشگاه"}</dd></dl>
    <Button asChild variant="outline" className="mt-6"><Link to="/account">حساب کاربری</Link></Button>
  </section>;
}