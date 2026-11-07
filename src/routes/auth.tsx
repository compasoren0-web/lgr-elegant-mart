import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  beforeLoad: () => { throw redirect({ to: "/account", replace: true }); },
  head: () => ({ meta: [
    { title: "ورود امن | گروه لشگری" },
    { name: "description", content: "ورود به حساب گروه لشگری." },
    { property: "og:title", content: "ورود امن | گروه لشگری" },
    { property: "og:description", content: "ورود به حساب گروه لشگری." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
});