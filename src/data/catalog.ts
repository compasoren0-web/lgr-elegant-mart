import ac24000 from "@/assets/ac-24000.jpg.asset.json";
import ashkhaaneAsset from "@/assets/ashkhaane.png.asset.json";
import heroAppliances from "@/assets/hero-appliances.jpg";
import heroBedding from "@/assets/hero-bedding.jpg";
import heroFood from "@/assets/hero-food.jpg";
import lavazemTahrirAsset from "@/assets/lavazem-tahrir.png.asset.json";
import pooshakAsset from "@/assets/pooshak-2.png.asset.json";
import tvQled55 from "@/assets/products/tv-qled-55.jpg";
import tvOled65 from "@/assets/products/tv-oled-65.jpg";
import fridgeSideBySide from "@/assets/products/fridge-side-by-side.jpg";
import fridgeCombi from "@/assets/products/fridge-combi.jpg";
import washer9kg from "@/assets/products/washer-9kg.jpg";
import washerDryer from "@/assets/products/washer-dryer.jpg";
import airPurifier from "@/assets/products/air-purifier.jpg";
import gasStove5 from "@/assets/products/gas-stove-5.jpg";
import microwave30 from "@/assets/products/microwave-30.jpg";
import vacuum2200 from "@/assets/products/vacuum-2200.jpg";
import mattressMedical from "@/assets/products/mattress-medical.jpg";
import mattressMemory from "@/assets/products/mattress-memory.jpg";
import pillowFiber from "@/assets/products/pillow-fiber.jpg";
import blanketDouble from "@/assets/products/blanket-double.jpg";
import sheetSet from "@/assets/products/sheet-set.jpg";
import riceHashemi10 from "@/assets/products/rice-hashemi-10.jpg";
import riceTarom5 from "@/assets/products/rice-tarom-5.jpg";
import oilSunflower3 from "@/assets/products/oil-sunflower-3.jpg";
import legumesPack from "@/assets/products/legumes-pack.jpg";
import teaEarlgrey from "@/assets/products/tea-earlgrey.jpg";
import sugarCube from "@/assets/products/sugar-cube.jpg";
import containerSet from "@/assets/products/container-set.jpg";
import kitchenToolsSet from "@/assets/products/kitchen-tools-set.jpg";
import notebookPack from "@/assets/products/notebook-pack.jpg";
import penSet from "@/assets/products/pen-set.jpg";
import menShirt from "@/assets/products/men-shirt.jpg";
import womenManto from "@/assets/products/women-manto.jpg";
import kidsSet from "@/assets/products/kids-set.jpg";

const customImages: Record<string, string> = {
  "ac-24000": ac24000.url,
  "tv-qled-55": tvQled55,
  "tv-oled-65": tvOled65,
  "fridge-side-by-side": fridgeSideBySide,
  "fridge-combi": fridgeCombi,
  "washer-9kg": washer9kg,
  "washer-dryer": washerDryer,
  "air-purifier": airPurifier,
  "gas-stove-5": gasStove5,
  "microwave-30": microwave30,
  "vacuum-2200": vacuum2200,
  "mattress-medical": mattressMedical,
  "mattress-memory": mattressMemory,
  "pillow-fiber": pillowFiber,
  "blanket-double": blanketDouble,
  "sheet-set": sheetSet,
  "rice-hashemi-10": riceHashemi10,
  "rice-tarom-5": riceTarom5,
  "oil-sunflower-3": oilSunflower3,
  "legumes-pack": legumesPack,
  "tea-earlgrey": teaEarlgrey,
  "sugar-cube": sugarCube,
  "container-set": containerSet,
  "kitchen-tools-set": kitchenToolsSet,
  "notebook-pack": notebookPack,
  "pen-set": penSet,
  "men-shirt": menShirt,
  "women-manto": womenManto,
  "kids-set": kidsSet,
};

export type SubCategory = { slug: string; title: string };

export type Category = {
  slug: string;
  title: string;
  tagline: string;
  image: string;
  children: SubCategory[];
};

export type Product = {
  slug: string;
  title: string;
  brand: string;
  category: string;
  sub: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  badges?: string[];
  stock: number;
  specs: { label: string; value: string }[];
  description: string;
};

export const categories: Category[] = [
  {
    slug: "home-appliances",
    title: "لوازم خانگی",
    tagline: "تلویزیون، یخچال، لباسشویی و کولر",
    image: heroAppliances,
    children: [
      { slug: "iron", title: "اتو" },
      { slug: "air-fryer", title: "سرخ‌کن و هواپز" },
      { slug: "rice-cooker", title: "پلوپز" },
      { slug: "food-prep", title: "خردکن، مخلوط‌کن و همزن" },
      { slug: "juicer", title: "آبمیوه‌گیری" },
      { slug: "coffee-tea", title: "قهوه، چای و صبحانه" },
      { slug: "vacuum", title: "جاروبرقی" },
      { slug: "dishwasher", title: "ظرفشویی" },
      { slug: "cookware", title: "ظروف و لوازم آشپزخانه" },
      { slug: "personal-care", title: "مراقبت شخصی" },
    ],
  },
  {
    slug: "bedding",
    title: "کالای خواب",
    tagline: "تشک، بالش، پتو و ملحفه",
    image: heroBedding,
    children: [
      { slug: "mattress", title: "تشک" },
      { slug: "pillow", title: "بالش" },
      { slug: "blanket", title: "پتو" },
      { slug: "bed-sheet", title: "ملحفه و روتختی" },
      { slug: "bedroom-accessories", title: "اکسسوری اتاق خواب" },
    ],
  },
  {
    slug: "food",
    title: "مواد غذایی",
    tagline: "برنج، روغن، حبوبات، چای و شکر",
    image: heroFood,
    children: [
      { slug: "rice", title: "برنج" },
      { slug: "oil", title: "روغن خوراکی" },
      { slug: "legumes", title: "حبوبات" },
      { slug: "tea", title: "چای" },
      { slug: "sugar", title: "شکر و قند" },
      { slug: "grocery", title: "خواروبار" },
    ],
  },
  {
    slug: "plastic-kitchenware",
    title: "پلاستیک و لوازم آشپزخانه",
    tagline: "ظروف نگهدارنده و ابزار آشپزخانه",
    image: ashkhaaneAsset.url,
    children: [
      { slug: "storage", title: "ظروف نگهدارنده" },
      { slug: "kitchen-tools", title: "ابزار آشپزخانه" },
      { slug: "household-plastic", title: "پلاستیک خانگی" },
      { slug: "food-containers", title: "ظروف یکبار مصرف" },
    ],
  },
  {
    slug: "stationery",
    title: "لوازم‌التحریر",
    tagline: "اداری، مدرسه و نوشت‌افزار",
    image: lavazemTahrirAsset.url,
    children: [
      { slug: "office", title: "لوازم اداری" },
      { slug: "school", title: "لوازم مدرسه" },
      { slug: "writing", title: "نوشت‌افزار" },
    ],
  },
  {
    slug: "clothing",
    title: "پوشاک",
    tagline: "مردانه، زنانه و بچگانه",
    image: pooshakAsset.url,
    children: [
      { slug: "men", title: "مردانه" },
      { slug: "women", title: "زنانه" },
      { slug: "kids", title: "بچگانه" },
    ],
  },
];

const img = (c: string) =>
  c === "home-appliances"
    ? heroAppliances
    : c === "plastic-kitchenware"
      ? ashkhaaneAsset.url
      : c === "stationery"
        ? lavazemTahrirAsset.url
        : c === "clothing"
          ? pooshakAsset.url
          : c === "bedding"
            ? heroBedding
            : heroFood;

type Seed = [string, string, string, string, string, number, number | undefined, number, number, string[]];

const seeds: Seed[] = [
  ["tv-qled-55", "تلویزیون هوشمند QLED ۵۵ اینچ", "الجی گروپ", "home-appliances", "tv", 42900000, 51900000, 4.7, 318, ["پرفروش"]],
  ["tv-oled-65", "تلویزیون OLED ۶۵ اینچ سری پرمیوم", "الجی گروپ", "home-appliances", "tv", 89500000, undefined, 4.9, 142, ["جدید"]],
  ["fridge-side-by-side", "یخچال ساید بای ساید ۳۰ فوت", "الجی گروپ", "home-appliances", "refrigerator", 118000000, 129000000, 4.6, 205, ["فروش ویژه"]],
  ["fridge-combi", "یخچال فریزر کمبی ۲۴ فوت", "پارس هوم", "home-appliances", "refrigerator", 64500000, undefined, 4.4, 96, []],
  ["washer-9kg", "ماشین لباسشویی ۹ کیلویی درایو مستقیم", "الجی گروپ", "home-appliances", "washing-machine", 47800000, 55000000, 4.8, 421, ["پرفروش"]],
  ["washer-dryer", "ماشین لباسشویی و خشک‌کن ۱۰ کیلویی", "پارس هوم", "home-appliances", "washing-machine", 72300000, undefined, 4.5, 88, []],
  ["ac-24000", "کولر گازی اینورتر ۲۴۰۰۰", "کلایم‌تک", "home-appliances", "air-conditioner", 12000, 44500000, 4.5, 176, ["فروش ویژه"]],
  ["air-purifier", "دستگاه تصفیه هوا هوشمند", "کلایم‌تک", "home-appliances", "air-conditioner", 14900000, undefined, 4.3, 61, ["جدید"]],
  ["gas-stove-5", "اجاق گاز ۵ شعله شیشه‌ای", "پارس هوم", "home-appliances", "kitchen-appliances", 26400000, 29900000, 4.4, 133, []],
  ["microwave-30", "مایکروویو ۳۰ لیتری گریل‌دار", "الجی گروپ", "home-appliances", "small-appliances", 15600000, undefined, 4.6, 244, []],
  ["vacuum-2200", "جاروبرقی ۲۲۰۰ وات سایلنت", "الجی گروپ", "home-appliances", "small-appliances", 9800000, 11500000, 4.5, 312, ["پرفروش"]],
  ["mattress-medical", "تشک طبی فنر منفصل دو نفره", "خواب آرام", "bedding", "mattress", 32500000, 38900000, 4.8, 189, ["فروش ویژه"]],
  ["mattress-memory", "تشک مموری فوم یک نفره", "خواب آرام", "bedding", "mattress", 18700000, undefined, 4.6, 74, []],
  ["pillow-fiber", "بالش الیاف میکروژل", "خواب آرام", "bedding", "pillow", 1250000, 1690000, 4.4, 520, ["پرفروش"]],
  ["blanket-double", "پتو مینک دو نفره درجه یک", "خواب آرام", "bedding", "blanket", 3480000, undefined, 4.7, 210, []],
  ["sheet-set", "ست ملحفه نخ پنبه ۴ تکه", "خواب آرام", "bedding", "bed-sheet", 2790000, 3200000, 4.5, 143, ["جدید"]],
  ["rice-hashemi-10", "برنج هاشمی ممتاز ۱۰ کیلویی", "شالیزار", "food", "rice", 9850000, 10900000, 4.7, 860, ["پرفروش"]],
  ["rice-tarom-5", "برنج طارم عطری ۵ کیلویی", "شالیزار", "food", "rice", 5290000, undefined, 4.6, 402, []],
  ["oil-sunflower-3", "روغن آفتابگردان ۳ لیتری", "طلای مایع", "food", "oil", 1290000, 1450000, 4.3, 611, ["فروش ویژه"]],
  ["legumes-pack", "پک حبوبات مخلوط ۵ کیلویی", "شالیزار", "food", "legumes", 3150000, undefined, 4.5, 178, []],
  ["tea-earlgrey", "چای ارل گری ممتاز ۵۰۰ گرمی", "چای بهار", "food", "tea", 1980000, 2350000, 4.8, 297, ["پرفروش"]],
  ["sugar-cube", "قند شکسته ۱۰ کیلویی", "شکرستان", "food", "sugar", 2450000, undefined, 4.2, 122, []],
  ["container-set", "ست ظروف نگهدارنده ۱۲ پارچه", "پلاست‌نو", "plastic-kitchenware", "storage", 1890000, 2290000, 4.5, 264, ["جدید"]],
  ["kitchen-tools-set", "ست ابزار آشپزخانه ۷ پارچه", "پلاست‌نو", "plastic-kitchenware", "kitchen-tools", 1450000, undefined, 4.4, 98, []],
  ["notebook-pack", "بسته دفتر ۱۰۰ برگ (۵ عددی)", "نویسا", "stationery", "school", 690000, 850000, 4.6, 340, ["فروش ویژه"]],
  ["pen-set", "ست خودکار و روان‌نویس اداری", "نویسا", "stationery", "writing", 420000, undefined, 4.5, 156, []],
  ["men-shirt", "پیراهن مردانه نخی جودون", "لومینا", "clothing", "men", 1890000, 2490000, 4.4, 210, ["جدید"]],
  ["women-manto", "مانتو زنانه کرپ اداری", "لومینا", "clothing", "women", 2650000, undefined, 4.6, 188, []],
  ["kids-set", "ست تیشرت و شلوار بچگانه", "لومینا", "clothing", "kids", 980000, 1250000, 4.7, 265, ["پرفروش"]],
];

export const products: Product[] = seeds.map(([slug, title, brand, category, sub, price, oldPrice, rating, reviews, badges]) => ({
  slug,
  title,
  brand,
  category,
  sub,
  price,
  ...(oldPrice ? { oldPrice } : {}),
  rating,
  reviews,
  image: customImages[slug] || img(category),
  badges,
  stock: 3 + (reviews % 17),
  description:
    `${title} از برند ${brand}، با تضمین اصالت کالا و گارانتی رسمی الجی گروپ عرضه می‌شود. این محصول با تمرکز بر کیفیت ساخت، دوام بالا و مصرف بهینه انرژی انتخاب شده است و پیش از ارسال توسط کارشناسان ما بازرسی می‌شود.`,
  specs: [
    { label: "برند", value: brand },
    { label: "گارانتی", value: "۱۸ ماه گارانتی رسمی" },
    { label: "ارسال", value: "ارسال سریع از انبار تهران" },
    { label: "کد کالا", value: slug.toUpperCase() },
  ],
}));

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const byCategory = (slug: string) => products.filter((p) => p.category === slug);

export const bestSellers = products.filter((p) => p.badges?.includes("پرفروش"));
export const flashSales = products.filter((p) => p.oldPrice).slice(0, 8);
export const newArrivals = products.filter((p) => p.badges?.includes("جدید"));
export const featured = products.slice(0, 8);

export const relatedTo = (p: Product) =>
  products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 6);

export const searchProducts = (q: string) => {
  const t = q.trim();
  if (!t) return [];
  return products.filter((p) => p.title.includes(t) || p.brand.includes(t)).slice(0, 8);
};

export const posts = [
  { slug: "choose-tv", title: "راهنمای خرید تلویزیون؛ QLED یا OLED؟", excerpt: "تفاوت پنل‌ها، نرخ نوسازی و اندازه مناسب اتاق شما.", tag: "راهنمای خرید" },
  { slug: "mattress-guide", title: "چطور تشک مناسب کمرمان را انتخاب کنیم؟", excerpt: "سختی تشک، نوع فنر و نکات مهم برای خواب بی‌درد.", tag: "کالای خواب" },
  { slug: "rice-storage", title: "نگهداری صحیح برنج و حبوبات در خانه", excerpt: "دما، رطوبت و ظروف مناسب برای جلوگیری از آفت.", tag: "مواد غذایی" },
];

export const formatPrice = (n: number) => n.toLocaleString("fa-IR");
export const discountPercent = (p: Product) =>
  p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;