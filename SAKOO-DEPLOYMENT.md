# استقرار Native پروژه LGR Elegant Mart روی SakuCloud

## وضعیت این نسخه

این تنظیمات، اجرای خود برنامه TanStack Start را به روش Native روی SakuCloud آماده می‌کند؛ از Dockerfile استفاده نمی‌شود.

**توجه مهم درباره دیتابیس:** نسخه فعلی برنامه همچنان از Supabase برای کاتالوگ، احراز هویت و عملیات فعلی استفاده می‌کند. این تغییرات به‌تنهایی دیتابیس Supabase را به PostgreSQL سکوکلود منتقل نمی‌کنند و نباید سرویس یا دیتابیس فعلی Supabase را خاموش کرد. انتقال داده‌ها و جایگزینی لایه دسترسی دیتابیس، کار جداگانه‌ای است که بعد از آماده‌شدن دیتابیس مقصد و دسترسی امن آن انجام می‌شود.

## مشخصات اجرا

- Framework: TanStack Start + React 19
- Build: `bun run build`
- Start: `node .output/server/index.mjs`
- Runtime: Node.js 22 یا بالاتر
- Package manager: Bun
- Nitro preset: `node-server`

## اتصال مخزن

در پنل SakuCloud:
1. یک اپلیکیشن جدید بسازید.
2. مخزن `compasoren0-web/lgr-elegant-mart` را متصل کنید.
3. شاخه `sakoo-cloud-native-runtime` را برای تست اولیه انتخاب کنید.
4. روش تشخیص/استقرار Native یا TanStack Start را انتخاب کنید؛ Dockerfile انتخاب نکنید.
5. پورت را روی مقدار `PORT` تزریق‌شده توسط پلتفرم بگذارید. برنامه باید روی همه اینترفیس‌ها گوش کند.

در ریشه مخزن عمداً Dockerfile وجود ندارد تا تشخیص Native پلتفرم فعال شود.

## متغیرهای محیطی

این متغیرها را در تنظیمات محیطی اپلیکیشن وارد کنید:

| متغیر | محل مصرف | توضیح |
|---|---|---|
| `VITE_SUPABASE_URL` | زمان Build | URL پروژه Supabase فعلی |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | زمان Build | کلید Publishable فعلی Supabase |
| `SUPABASE_URL` | زمان اجرا | URL پروژه Supabase برای SSR و توابع سرور |
| `SUPABASE_PUBLISHABLE_KEY` | زمان اجرا | کلید Publishable برای درخواست‌های سرور |
| `PORT` | زمان اجرا | معمولاً توسط SakuCloud تنظیم می‌شود |

کلید Publishable برای استفاده عمومی طراحی شده است؛ هرگز کلید `service_role` یا رمز دیتابیس را در متغیرهای `VITE_*` قرار ندهید. فایل `.env` محلی نباید در Git ثبت شود.

## Build و Start

فرمان Build:

```bash
bun install --frozen-lockfile
bun run build
```

فرمان Start:

```bash
node .output/server/index.mjs
```

پس از Push به شاخه کاری، GitHub Actions فایل lock را با رجیستری عمومی npm بازسازی می‌کند و Build را بررسی می‌کند. استقرار نهایی فقط پس از موفقیت این بررسی و تست مسیرهای اصلی انجام شود.

## کنترل‌های پس از استقرار

- صفحه اصلی باز شود.
- صفحه محصول و دسته‌بندی با Refresh مستقیم باز شوند.
- جست‌وجو، سبد خرید و تصاویر بررسی شوند.
- ورود مشتری و مسیرهای محافظت‌شده بررسی شوند.
- پنل مدیریت و مجوزهای سمت سرور بررسی شوند.
- لاگ‌های SSR و خطاهای Build بررسی شوند.

## کارهای خارج از این مرحله

- انتقال واقعی جدول‌ها و داده‌ها از Supabase به PostgreSQL سکوکلود
- انتقال فایل‌های Storage و تصاویر
- جایگزینی Supabase Auth
- اتصال کد برنامه به `DATABASE_URL`
- اجرای مهاجرت‌های دیتابیس روی محیط مقصد

تا زمان تکمیل و تأیید این موارد، Supabase منبع داده و احراز هویت فعال باقی می‌ماند.
