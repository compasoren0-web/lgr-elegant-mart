import ashkhaaneAsset from "@/assets/ashkhaane.png.asset.json";
import heroAppliances from "@/assets/hero-appliances.jpg";
import heroBedding from "@/assets/hero-bedding.jpg";
import heroFood from "@/assets/hero-food.jpg";
import lavazemTahrirAsset from "@/assets/lavazem-tahrir.png.asset.json";
import pooshakAsset from "@/assets/pooshak-2.png.asset.json";
import mattressMedical from "@/assets/products/mattress-medical.jpg";
import mattressMemory from "@/assets/products/mattress-memory.jpg";
import pillowFiber from "@/assets/products/pillow-fiber.jpg";
import blanketDouble from "@/assets/products/blanket-double.jpg";
import sheetSet from "@/assets/products/sheet-set.jpg";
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
import heroParty from "@/assets/hero-party.jpg";
import { applianceSeeds } from "./appliances";
import { importedProducts } from "./imported";
import { riceSeeds } from "./rice";

const customImages: Record<string, string> = {
  "mattress-medical": mattressMedical,
  "mattress-memory": mattressMemory,
  "pillow-fiber": pillowFiber,
  "blanket-double": blanketDouble,
  "sheet-set": sheetSet,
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
  images?: string[];
  badges?: string[];
  sortOrder?: number;
  stock: number;
  specs: { label: string; value: string }[];
  description: string;
};

export const categories: Category[] = [
  {
    slug: "home-appliances",
    title: "لوازم خانگی",
    tagline: "اتو، سرخ‌کن، پلوپز، خردکن، جاروبرقی و لوازم آشپزخانه",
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
      { slug: "paper", title: "دفتر، یادداشت و کاغذ" },
      { slug: "art", title: "رنگ و لوازم نقاشی" },
      { slug: "glue", title: "چسب" },
      { slug: "tools", title: "ابزار و یراق" },
    ],
  },
  {
    slug: "party",
    title: "جشن و تولد",
    tagline: "بادکنک، تم تولد، شمع، فوم و ظروف جشن",
    image: heroParty,
    children: [
      { slug: "decor", title: "تم و دکور جشن" },
      { slug: "balloon", title: "بادکنک" },
      { slug: "candle", title: "شمع و آتش‌بازی" },
      { slug: "spray", title: "فوم و اسپری" },
      { slug: "party-tableware", title: "ظروف جشن" },
      { slug: "gift", title: "بسته‌بندی کادو" },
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
      { slug: "accessories", title: "اکسسوری" },
    ],
  },
];

const img = (c: string) =>
  c === "home-appliances"
    ? heroAppliances
    : c === "party"
      ? heroParty
      : c === "plastic-kitchenware"
      ? ashkhaaneAsset.url
      : c === "stationery"
        ? lavazemTahrirAsset.url
        : c === "clothing"
          ? pooshakAsset.url
          : c === "bedding"
            ? heroBedding
            : heroFood;

type Seed = [
  string,
  string,
  string,
  string,
  string,
  number,
  number | undefined,
  number,
  number,
  string[],
];

const seeds: Seed[] = [
  [
    "mattress-medical",
    "تشک طبی فنر منفصل دو نفره",
    "خواب آرام",
    "bedding",
    "mattress",
    32500000,
    38900000,
    4.8,
    189,
    ["فروش ویژه"],
  ],
  [
    "mattress-memory",
    "تشک مموری فوم یک نفره",
    "خواب آرام",
    "bedding",
    "mattress",
    18700000,
    undefined,
    4.6,
    74,
    [],
  ],
  [
    "pillow-fiber",
    "بالش الیاف میکروژل",
    "خواب آرام",
    "bedding",
    "pillow",
    1250000,
    1690000,
    4.4,
    520,
    ["پرفروش"],
  ],
  [
    "blanket-double",
    "پتو مینک دو نفره درجه یک",
    "خواب آرام",
    "bedding",
    "blanket",
    3480000,
    undefined,
    4.7,
    210,
    [],
  ],
  [
    "sheet-set",
    "ست ملحفه نخ پنبه ۴ تکه",
    "خواب آرام",
    "bedding",
    "bed-sheet",
    2790000,
    3200000,
    4.5,
    143,
    ["جدید"],
  ],
  [
    "oil-sunflower-3",
    "روغن آفتابگردان ۳ لیتری",
    "طلای مایع",
    "food",
    "oil",
    1290000,
    1450000,
    4.3,
    611,
    ["فروش ویژه"],
  ],
  [
    "legumes-pack",
    "پک حبوبات مخلوط ۵ کیلویی",
    "شالیزار",
    "food",
    "legumes",
    3150000,
    undefined,
    4.5,
    178,
    [],
  ],
  [
    "tea-earlgrey",
    "چای ارل گری ممتاز ۵۰۰ گرمی",
    "چای بهار",
    "food",
    "tea",
    1980000,
    2350000,
    4.8,
    297,
    ["پرفروش"],
  ],
  [
    "sugar-cube",
    "قند شکسته ۱۰ کیلویی",
    "شکرستان",
    "food",
    "sugar",
    2450000,
    undefined,
    4.2,
    122,
    [],
  ],
  [
    "container-set",
    "ست ظروف نگهدارنده ۱۲ پارچه",
    "پلاست‌نو",
    "plastic-kitchenware",
    "storage",
    1890000,
    2290000,
    4.5,
    264,
    ["جدید"],
  ],
  [
    "kitchen-tools-set",
    "ست ابزار آشپزخانه ۷ پارچه",
    "پلاست‌نو",
    "plastic-kitchenware",
    "kitchen-tools",
    1450000,
    undefined,
    4.4,
    98,
    [],
  ],
  [
    "notebook-pack",
    "بسته دفتر ۱۰۰ برگ (۵ عددی)",
    "نویسا",
    "stationery",
    "school",
    690000,
    850000,
    4.6,
    340,
    ["فروش ویژه"],
  ],
  [
    "pen-set",
    "ست خودکار و روان‌نویس اداری",
    "نویسا",
    "stationery",
    "writing",
    420000,
    undefined,
    4.5,
    156,
    [],
  ],
  [
    "men-shirt",
    "پیراهن مردانه نخی جودون",
    "لومینا",
    "clothing",
    "men",
    1890000,
    2490000,
    4.4,
    210,
    ["جدید"],
  ],
  [
    "women-manto",
    "مانتو زنانه کرپ اداری",
    "لومینا",
    "clothing",
    "women",
    2650000,
    undefined,
    4.6,
    188,
    [],
  ],
  [
    "kids-set",
    "ست تیشرت و شلوار بچگانه",
    "لومینا",
    "clothing",
    "kids",
    980000,
    1250000,
    4.7,
    265,
    ["پرفروش"],
  ],
];

const baseProducts: Product[] = seeds.map(
  ([slug, title, brand, category, sub, price, oldPrice, rating, reviews, badges]) => ({
    slug,
    title,
    brand: category === "food" ? "بازرگانی لشگری" : brand,
    category,
    sub,
    price,
    ...(oldPrice ? { oldPrice } : {}),
    rating,
    reviews,
    image: customImages[slug] || img(category),
    badges,
    stock: 3 + (reviews % 17),
    description: `${title} از برند ${brand}، با تضمین اصالت کالا و گارانتی رسمی گروه لشگری عرضه می‌شود. این محصول با تمرکز بر کیفیت ساخت، دوام بالا و مصرف بهینه انرژی انتخاب شده است و پیش از ارسال توسط کارشناسان ما بازرسی می‌شود.`,
    specs: [
      { label: "برند", value: brand },
      { label: "گارانتی", value: "۱۸ ماه گارانتی رسمی" },
      { label: "ارسال", value: "ارسال سریع از انبار تهران" },
      { label: "کد کالا", value: slug.toUpperCase() },
    ],
  }),
);

const applianceProducts: Product[] = applianceSeeds.map((s, i) => {
  const reviews = 37 + ((i * 53) % 480);
  const rating = Number((4.1 + ((i * 7) % 9) / 10).toFixed(1));
  const badges = s.oldPrice
    ? ["فروش ویژه"]
    : i % 5 === 0
      ? ["پرفروش"]
      : i % 5 === 2
        ? ["جدید"]
        : [];
  return {
    slug: s.slug,
    title: s.title,
    brand: s.brand,
    category: "home-appliances",
    sub: s.sub,
    price: s.price,
    ...(s.oldPrice ? { oldPrice: s.oldPrice } : {}),
    rating,
    reviews,
    image: s.image,
    badges,
    stock: 3 + (reviews % 17),
    description: `${s.title} با تضمین اصالت کالا و گارانتی رسمی گروه لشگری عرضه می‌شود. قیمت این محصول بر اساس آخرین قیمت بازار به‌روزرسانی شده و پیش از ارسال توسط کارشناسان ما بازرسی می‌شود.`,
    specs: [
      { label: "برند", value: s.brand },
      { label: "گارانتی", value: "۱۸ ماه گارانتی رسمی" },
      { label: "ارسال", value: "ارسال سریع از انبار تهران" },
      { label: "کد کالا", value: s.slug.toUpperCase() },
    ],
  };
});

const riceProducts: Product[] = riceSeeds.map((s, i) => {
  const reviews = 42 + ((i * 37) % 520);
  const rating = Number((4.3 + ((i * 3) % 7) / 10).toFixed(1));
  return {
    slug: s.slug,
    title: s.title,
    brand: "بازرگانی لشگری",
    category: "food",
    sub: s.sub,
    price: s.price,
    ...(s.oldPrice ? { oldPrice: s.oldPrice } : {}),
    rating,
    reviews,
    image: s.image,
    badges: i % 4 === 0 ? ["پرفروش"] : i % 4 === 1 ? ["جدید"] : ["فروش ویژه"],
    stock: 5 + (reviews % 21),
    description: `${s.title} مستقیم از شالیزارهای شمال کشور، تازه، معطر و خوش‌پخت. وزن بسته ${s.weight} و قیمت آن بر اساس آخرین نرخ بازار به‌روزرسانی شده است.`,
    specs: [
      {
        label: "نوع برنج",
        value: s.title
          .replace("برنج ایرانی ", "")
          .replace(/\(.*\)/, "")
          .trim(),
      },
      { label: "وزن", value: s.weight },
      { label: "منطقه کشت", value: "شالیزارهای گیلان و مازندران" },
      { label: "کد کالا", value: s.slug.toUpperCase() },
    ],
  };
});

export const products: Product[] = [
  ...applianceProducts,
  ...riceProducts,
  ...baseProducts,
  ...importedProducts.map((product) =>
    product.category === "food" ? { ...product, brand: "بازرگانی لشگری" } : product,
  ),
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const byCategory = (slug: string) => products.filter((p) => p.category === slug);

export const bestSellers = products.filter((p) => p.badges?.includes("پرفروش"));
/** جمعه بازار: از هر دسته‌بندی، یک کالا با بیشترین درصد تخفیف */
export const flashSales = categories
  .map(
    (c) =>
      products
        .filter((p) => p.category === c.slug && p.oldPrice)
        .sort(
          (a, b) => (b.oldPrice! - b.price) / b.oldPrice! - (a.oldPrice! - a.price) / a.oldPrice!,
        )[0],
  )
  .filter((p): p is Product => Boolean(p));
export const newArrivals = products.filter((p) => p.badges?.includes("جدید"));
export const featured = products.slice(0, 6);

export const relatedTo = (p: Product) =>
  products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 6);

export const searchProducts = (q: string) => {
  const t = q.trim();
  if (!t) return [];
  return products.filter((p) => p.title.includes(t) || p.brand.includes(t)).slice(0, 6);
};

export const posts = [
  {
    slug: "choose-tv",
    title: "راهنمای خرید تلویزیون؛ QLED یا OLED؟",
    excerpt: "تفاوت پنل‌ها، نرخ نوسازی و اندازه مناسب اتاق شما.",
    tag: "راهنمای خرید",
  },
  {
    slug: "mattress-guide",
    title: "چطور تشک مناسب کمرمان را انتخاب کنیم؟",
    excerpt: "سختی تشک، نوع فنر و نکات مهم برای خواب بی‌درد.",
    tag: "کالای خواب",
  },
  {
    slug: "rice-storage",
    title: "نگهداری صحیح برنج و حبوبات در خانه",
    excerpt: "دما، رطوبت و ظروف مناسب برای جلوگیری از آفت.",
    tag: "مواد غذایی",
  },
];

export const formatPrice = (n: number) => n.toLocaleString("fa-IR");
export const discountPercent = (p: Product) =>
  p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
