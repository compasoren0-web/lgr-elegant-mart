import { useEffect, useState } from "react";
import { absUrl } from "@/lib/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { User as AuthUser } from "@supabase/supabase-js";
import { Bell, LogOut, Mail, Package, User } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { authErrorFa, isEmail } from "@/lib/auth-errors";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "ورود و حساب کاربری | گروه لشگری" },
      {
        name: "description",
        content: "ورود و ثبت‌نام با ایمیل و رمز عبور و مدیریت سفارش‌های شما در گروه لشگری.",
      },
      { property: "og:title", content: "ورود و حساب کاربری | گروه لشگری" },
      { property: "og:description", content: "ورود امن و پیگیری سفارش‌ها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: absUrl("/account") },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: absUrl("/account") }],
  }),
  component: AccountPage,
});

type Profile = { display_name: string | null; phone: string | null; created_at: string };

function AccountPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    // getUser() re-validates the session with the auth server.
    supabase.auth.getUser().then(({ data: u }) => {
      setUser(u.user ?? null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <section className="rounded-3xl border border-border bg-card p-5">
          {loading ? (
            <p className="text-xs text-muted-foreground">در حال بارگذاری…</p>
          ) : user ? (
            <AccountPanel user={user} />
          ) : (
            <AuthForm />
          )}
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Package, t: "سفارش‌های من", d: user ? "هنوز سفارشی ثبت نشده است" : "پیگیری مرحله‌به‌مرحله ارسال" },
            { icon: User, t: "اطلاعات حساب", d: "آدرس‌ها و اطلاعات تماس" },
            { icon: Bell, t: "اطلاع‌رسانی‌ها", d: "کاهش قیمت و موجود شدن کالا" },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-border bg-card p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
                <x.icon className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold">{x.t}</p>
              <p className="mt-1 text-xs text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function AuthForm() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email.trim() || (mode !== "forgot" && !password)) return setError("لطفاً همه فیلدها را کامل کنید.");
    if (!isEmail(email)) return setError("ایمیل وارد شده معتبر نیست.");
    if (mode === "signup" && password.length < 8) return setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        toast.success("با موفقیت وارد شدید");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin + "/account",
            data: name.trim() ? { display_name: name.trim() } : undefined,
          },
        });
        if (error) throw error;
        // Existing confirmed email returns a user with no identities.
        if (data.user && data.user.identities?.length === 0) {
          throw { code: "user_already_exists" };
        }
        if (!data.session) setInfo("ثبت‌نام انجام شد. لینک تأیید به ایمیل شما ارسال شد؛ پس از تأیید وارد شوید.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        setInfo("اگر این ایمیل ثبت شده باشد، لینک بازیابی رمز عبور برای شما ارسال شد.");
      }
    } catch (err) {
      setError(authErrorFa(err));
    } finally {
      setBusy(false);
    }
  }

  const input = "mt-1.5 w-full rounded-xl border border-border bg-secondary px-3 py-3 text-sm outline-none";
  return (
    <>
      <h1 className="text-xl font-black">
        {mode === "forgot" ? "بازیابی رمز عبور" : "ورود به گروه لشگری"}
      </h1>
      <p className="mt-1 text-xs text-muted-foreground">
        برای پیگیری سفارش‌ها و خرید سریع‌تر وارد شوید.
      </p>

      {mode !== "forgot" && (
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1 text-xs font-bold">
          {(
            [
              ["login", "ورود"],
              ["signup", "ثبت‌نام"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setMode(k);
                setError("");
                setInfo("");
              }}
              className={`rounded-lg py-2.5 ${mode === k ? "bg-card text-brand" : "text-muted-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <form className="mt-4 space-y-3" onSubmit={submit} noValidate>
        {mode === "signup" && (
          <label className="block text-xs font-bold">
            نام و نام خانوادگی (اختیاری)
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={input} />
          </label>
        )}
        <label className="block text-xs font-bold">
          ایمیل
          <span className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-secondary px-3 py-3">
            <Mail className="size-4 text-muted-foreground" />
            <input
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-transparent text-sm outline-none"
            />
          </span>
        </label>
        {mode !== "forgot" && (
          <label className="block text-xs font-bold">
            رمز عبور
            <input
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={input}
            />
          </label>
        )}
        {error && <p role="alert" className="text-xs font-bold text-destructive">{error}</p>}
        {info && <p className="text-xs font-bold text-accent">{info}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-brand py-3.5 text-sm font-bold text-brand-foreground disabled:opacity-60"
        >
          {busy ? "لطفاً صبر کنید…" : mode === "login" ? "ورود" : mode === "signup" ? "ثبت‌نام" : "ارسال لینک بازیابی"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "forgot" ? "login" : "forgot");
            setError("");
            setInfo("");
          }}
          className="w-full text-center text-xs font-bold text-muted-foreground hover:text-brand"
        >
          {mode === "forgot" ? "بازگشت به ورود" : "رمز عبور را فراموش کرده‌اید؟"}
        </button>
      </form>
    </>
  );
}

function AccountPanel({ user }: { user: AuthUser }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    supabase
      .from("profiles")
      .select("display_name, phone, created_at")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setErr(authErrorFa(error));
        setProfile(data);
        setName(data?.display_name ?? "");
      });
  }, [user.id]);

  async function save() {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: name.trim() || null })
      .eq("user_id", user.id);
    setSaving(false);
    if (error) toast.error(authErrorFa(error));
    else toast.success("اطلاعات ذخیره شد");
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    toast.success("از حساب خارج شدید");
    navigate({ to: "/account", replace: true });
  }

  return (
    <>
      <h1 className="text-xl font-black">حساب کاربری من</h1>
      <p className="mt-1 text-xs text-muted-foreground" dir="ltr">{user.email}</p>
      <div className="mt-4 space-y-3">
        <label className="block text-xs font-bold">
          نام نمایشی
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-secondary px-3 py-3 text-sm outline-none"
          />
        </label>
        {profile && (
          <p className="text-xs text-muted-foreground">
            عضویت از: {new Date(profile.created_at).toLocaleDateString("fa-IR")}
          </p>
        )}
        {err && <p className="text-xs font-bold text-destructive">{err}</p>}
        <button
          type="button"
          onClick={save}
          disabled={saving || !profile}
          className="w-full rounded-xl bg-brand py-3.5 text-sm font-bold text-brand-foreground disabled:opacity-60"
        >
          {saving ? "در حال ذخیره…" : "ذخیره اطلاعات"}
        </button>
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-bold text-muted-foreground hover:text-destructive"
        >
          <LogOut className="size-4" /> خروج از حساب
        </button>
      </div>
    </>
  );
}
