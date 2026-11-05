import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { authErrorFa } from "@/lib/auth-errors";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "تعیین رمز عبور جدید | گروه لشگری" },
      { name: "description", content: "تعیین رمز عبور جدید برای حساب کاربری گروه لشگری." },
      { property: "og:title", content: "تعیین رمز عبور جدید | گروه لشگری" },
      { property: "og:description", content: "بازیابی رمز عبور حساب کاربری." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => s.session && setReady(true));
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (pw.length < 8) return setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
    if (pw !== pw2) return setError("تکرار رمز عبور یکسان نیست.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setError(authErrorFa(error));
    toast.success("رمز عبور با موفقیت تغییر کرد");
    navigate({ to: "/account", replace: true });
  }

  const input = "mt-1.5 w-full rounded-xl border border-border bg-secondary px-3 py-3 text-sm outline-none";
  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <section className="rounded-3xl border border-border bg-card p-5">
        <h1 className="text-xl font-black">رمز عبور جدید</h1>
        {!ready ? (
          <p className="mt-3 text-xs text-muted-foreground">
            در حال بررسی لینک بازیابی… اگر این صفحه را مستقیم باز کرده‌اید، از لینک ارسال‌شده به ایمیل خود استفاده کنید.
          </p>
        ) : (
          <form className="mt-4 space-y-3" onSubmit={submit}>
            <label className="block text-xs font-bold">
              رمز عبور جدید
              <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={input} />
            </label>
            <label className="block text-xs font-bold">
              تکرار رمز عبور
              <input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} className={input} />
            </label>
            {error && <p role="alert" className="text-xs font-bold text-destructive">{error}</p>}
            <button disabled={busy} className="w-full rounded-xl bg-brand py-3.5 text-sm font-bold text-brand-foreground disabled:opacity-60">
              {busy ? "در حال ذخیره…" : "ذخیره رمز عبور"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
