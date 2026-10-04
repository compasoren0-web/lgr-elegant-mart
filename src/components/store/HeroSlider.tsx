import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import heroAppliances from "@/assets/hero-appliances.jpg";
import heroBedding from "@/assets/hero-bedding.jpg";
import heroFood from "@/assets/hero-food.jpg";
import ashkhaaneAsset from "@/assets/ashkhaane.png.asset.json";
import lavazemTahrirAsset from "@/assets/lavazem-tahrir.png.asset.json";
import pooshakAsset from "@/assets/pooshak-2.png.asset.json";

const slides = [
  {
    image: heroAppliances,
    kicker: "فصل نو، خانه نو",
    title: "لوازم خانگی پرمیوم با گارانتی رسمی",
    text: "تلویزیون، یخچال و لباسشویی با تضمین اصالت و ارسال سریع",
    to: "/category/home-appliances",
    cta: "خرید لوازم خانگی",
  },
  {
    image: heroBedding,
    kicker: "خواب آرام",
    title: "تشک و کالای خواب با تخفیف ویژه",
    text: "تشک طبی، بالش و پتو با کیفیت هتلی",
    to: "/category/bedding",
    cta: "مشاهده کالای خواب",
  },
  {
    image: heroFood,
    kicker: "سبد ماهانه",
    title: "خواروبار خانه با قیمت عمده",
    text: "برنج، روغن، حبوبات و چای؛ تازه و اصل",
    to: "/category/food",
    cta: "خرید مواد غذایی",
  },
  {
    image: ashkhaaneAsset.url,
    kicker: "آشپزخانه مرتب",
    title: "پلاستیک و لوازم آشپزخانه باکیفیت",
    text: "ظروف نگهدارنده و ابزار آشپزخانه با قیمت مناسب",
    to: "/category/plastic-kitchenware",
    cta: "مشاهده لوازم آشپزخانه",
  },
  {
    image: lavazemTahrirAsset.url,
    kicker: "مهر مدرسه",
    title: "لوازم‌التحریر اداری و مدرسه",
    text: "دفتر، خودکار و لوازم اداری با تخفیف ویژه",
    to: "/category/stationery",
    cta: "خرید لوازم‌التحریر",
  },
  {
    image: pooshakAsset.url,
    kicker: "استایل روز",
    title: "پوشاک مردانه، زنانه و بچگانه",
    text: "جدیدترین مدل‌های لباس با کیفیت درجه یک",
    to: "/category/clothing",
    cta: "مشاهده پوشاک",
  },
];

export function HeroSlider() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative -mx-4 overflow-hidden rounded-none border-y sm:mx-0 sm:rounded-3xl sm:border border-border bg-brand-deep shadow-[var(--shadow-card)]">
      <div className="relative aspect-2/1 sm:aspect-21/8">
        {slides.map((s, idx) => (
          <img
            key={s.to}
            src={s.image}
            alt={s.title}
            width={1600}
            height={912}
            {...(idx === 0 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
            decoding="async"
            className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${idx === i ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-linear-to-l from-brand-deep/95 via-brand-deep/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center gap-2 p-5 sm:gap-4 sm:p-12">
          <span className="w-fit rounded-full bg-orange/90 px-3 py-1 text-[11px] font-bold text-orange-foreground">
            {slides[i]!.kicker}
          </span>
          <h1 className="max-w-xl text-lg font-black leading-tight text-primary-foreground sm:text-4xl">
            {slides[i]!.title}
          </h1>
          <p className="max-w-md text-xs text-primary-foreground/80 sm:text-base">
            {slides[i]!.text}
          </p>
          <Link
            to={slides[i]!.to}
            className="mt-1 hidden w-fit sm:inline-flex items-center gap-2 rounded-xl bg-card px-5 py-3 text-sm font-bold text-brand transition-transform hover:scale-[1.02]"
          >
            {slides[i]!.cta}
            <ArrowLeft className="size-4" />
          </Link>
        </div>
        <div className="absolute bottom-4 flex gap-2 start-6 sm:start-12">
          {slides.map((s, idx) => (
            <button
              key={s.to}
              type="button"
              aria-label={`اسلاید ${idx + 1}`}
              onClick={() => setI(idx)}
              className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-orange" : "w-3 bg-primary-foreground/50"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
