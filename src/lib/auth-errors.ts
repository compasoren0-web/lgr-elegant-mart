// Maps auth errors to Persian user-facing messages.
export function authErrorFa(err: unknown): string {
  const e = err as { message?: string; status?: number; name?: string; code?: string } | null;
  const msg = (e?.message || "").toLowerCase();
  const code = e?.code || "";
  if (
    e?.name === "AuthRetryableFetchError" ||
    e?.name === "TypeError" ||
    msg.includes("failed to fetch") ||
    msg.includes("network")
  )
    return "خطا در ارتباط با سرور. اتصال اینترنت را بررسی و دوباره تلاش کنید.";
  if (code === "invalid_credentials" || msg.includes("invalid login credentials"))
    return "ایمیل یا رمز عبور اشتباه است.";
  if (code === "user_already_exists" || msg.includes("already registered"))
    return "این ایمیل قبلاً ثبت‌نام شده است. وارد شوید.";
  if (code === "email_not_confirmed" || msg.includes("email not confirmed"))
    return "ایمیل شما هنوز تأیید نشده است. لینک تأیید را در صندوق ایمیل باز کنید.";
  if (code === "weak_password" || msg.includes("password should"))
    return "رمز عبور ضعیف است. حداقل ۸ کاراکتر و ترکیبی از حروف و اعداد انتخاب کنید.";
  if (code === "over_email_send_rate_limit" || e?.status === 429)
    return "تعداد درخواست‌ها زیاد است. چند دقیقه بعد دوباره تلاش کنید.";
  if (code === "email_address_invalid" || msg.includes("not allowed") || (msg.includes("invalid") && msg.includes("email"))) return "ایمیل وارد شده معتبر نیست.";
  return "خطایی رخ داد. لطفاً دوباره تلاش کنید.";
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
