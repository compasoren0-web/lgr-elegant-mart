import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canAccessAdmin } from "./admin-access";
import { createHttpError } from "./server-errors";

const IMAGE_BUCKET = "lgr-product-images";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

function isPrivateIpv4(address: string) {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return true;
  const [a, b] = parts;
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

function isPrivateIp(address: string) {
  const normalized = address.toLowerCase().replace(/^\[|\]$/g, "");
  if (isIP(normalized) === 4) return isPrivateIpv4(normalized);
  if (isIP(normalized) === 6) {
    if (normalized.startsWith("::ffff:")) {
      const tail = normalized.slice(7);
      if (tail.includes(".")) return isPrivateIpv4(tail);
      const groups = tail.split(":").slice(-2).map((part) => parseInt(part || "0", 16));
      if (groups.length === 2 && groups.every(Number.isFinite)) {
        return isPrivateIpv4(`${groups[0] >> 8}.${groups[0] & 255}.${groups[1] >> 8}.${groups[1] & 255}`);
      }
      return true;
    }
    return normalized === "::" || normalized === "::1" ||
      normalized.startsWith("fc") || normalized.startsWith("fd") ||
      /^fe[89ab]/.test(normalized) || normalized.startsWith("ff");
  }
  return true;
}

async function assertPublicRemoteHost(url: URL) {
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("فقط نشانی‌های HTTP و HTTPS پذیرفته می‌شوند");
  }
  if (url.username || url.password) throw new Error("نشانی تصویر نباید نام کاربری یا رمز داشته باشد");
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new Error("درگاه این نشانی مجاز نیست");
  }

  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    throw new Error("نشانی میزبان معتبر نیست");
  }

  if (isIP(host)) {
    if (isPrivateIp(host)) throw new Error("نشانی‌های داخلی یا خصوصی قابل دریافت نیستند");
    return;
  }

  const records = await lookup(host, { all: true, verbatim: true });
  if (!records.length || records.some((record) => isPrivateIp(record.address))) {
    throw new Error("میزبان نشانی عمومی معتبری ندارد");
  }
}

async function fetchRemoteImage(input: string) {
  let url = new URL(input);

  for (let redirectCount = 0; redirectCount <= 3; redirectCount += 1) {
    await assertPublicRemoteHost(url);
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
      headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif,*/*;q=0.2" },
    });

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location || redirectCount === 3) throw new Error("تعداد تغییرمسیرهای تصویر بیش از حد مجاز است");
      url = new URL(location, url);
      continue;
    }

    if (!response.ok) throw new Error(`دریافت تصویر از سایت مبدأ ناموفق بود (${response.status})`);
    const contentType = (response.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
    if (!ALLOWED_IMAGE_TYPES.has(contentType)) throw new Error("فایل نشانی واردشده تصویر معتبر یا با فرمت پشتیبانی‌شده نیست");

    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentLength > MAX_IMAGE_BYTES) throw new Error("حجم تصویر بیشتر از ۸ مگابایت است");

    if (!response.body) throw new Error("محتوای تصویر از سایت مبدأ دریافت نشد");
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_IMAGE_BYTES) {
        await reader.cancel();
        throw new Error("حجم تصویر بیشتر از ۸ مگابایت است");
      }
      chunks.push(value);
    }
    if (!totalBytes) throw new Error("فایل تصویر خالی است");
    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    const isGif = String.fromCharCode(...bytes.slice(0, 6)) === "GIF87a" || String.fromCharCode(...bytes.slice(0, 6)) === "GIF89a";
    const isWebp = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    const isAvif = String.fromCharCode(...bytes.slice(4, 12)).includes("ftypavif") || String.fromCharCode(...bytes.slice(4, 12)).includes("ftypavis");
    const signatureMatches = ({
      "image/jpeg": isJpeg,
      "image/png": isPng,
      "image/gif": isGif,
      "image/webp": isWebp,
      "image/avif": isAvif,
    } as Record<string, boolean>)[contentType];
    if (!signatureMatches) throw new Error("محتوای فایل با فرمت تصویر اعلام‌شده مطابقت ندارد");
    return { bytes, contentType };
  }

  throw new Error("دریافت تصویر انجام نشد");
}

export const importAdminProductImage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ url: z.string().trim().url().max(2048) }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: roleRows, error: roleError } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);

    if (roleError) throw new Error("بررسی مجوز مدیریت انجام نشد");
    const roles = (roleRows ?? []).map((row: { role: string }) => row.role);
    if (!canAccessAdmin(roles)) throw createHttpError("دسترسی مدیریت مجاز نیست", 403);

    const { bytes, contentType } = await fetchRemoteImage(data.url);
    const extension = ({
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/avif": "avif",
      "image/gif": "gif",
    } as Record<string, string>)[contentType]!;
    const objectPath = `products/imported/${crypto.randomUUID()}.${extension}`;

    const { data: uploaded, error: uploadError } = await context.supabase.storage
      .from(IMAGE_BUCKET)
      .upload(objectPath, bytes, {
        cacheControl: "31536000",
        contentType,
        upsert: false,
      });

    if (uploadError || !uploaded) {
      throw new Error("ذخیره تصویر در مخزن فروشگاه ناموفق بود؛ تنظیمات Storage و مجوزها را بررسی کنید");
    }

    const { data: publicData } = context.supabase.storage
      .from(IMAGE_BUCKET)
      .getPublicUrl(uploaded.path);

    return { url: publicData.publicUrl, path: uploaded.path };
  });
