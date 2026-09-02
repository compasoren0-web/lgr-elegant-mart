import sarlasheAsset from "@/assets/rice/sarlashe.webp.asset.json";
import taromAsset from "@/assets/rice/tarom.webp.asset.json";
import hashemiAsset from "@/assets/rice/hashemi.webp.asset.json";
import doodiAsset from "@/assets/rice/doodi.webp.asset.json";
import kesht2Asset from "@/assets/rice/kesht2.webp.asset.json";
import shirudiAsset from "@/assets/rice/shirudi.webp.asset.json";
import fajrAsset from "@/assets/rice/fajr.webp.asset.json";
import zarddamAsset from "@/assets/rice/zarddam.jpg.asset.json";
import damsiahAsset from "@/assets/rice/damsiah.jpg.asset.json";

export type RiceSeed = {
  slug: string;
  title: string;
  brand: string;
  sub: string;
  price: number;
  oldPrice?: number;
  image: string;
  weight: string;
};

type Variety = {
  key: string;
  name: string;
  image: string;
  /** [1kg, 5kg, 10kg, 20kg] current prices */
  prices: [number, number, number, number];
  /** [1kg, 5kg, 10kg, 20kg] previous prices */
  oldPrices: [number, number, number, number];
};

const varieties: Variety[] = [
  {
    key: "sarlashe-hashemi",
    name: "سرلاشه هاشمی",
    image: sarlasheAsset.url,
    prices: [280000, 1400000, 2800000, 5600000],
    oldPrices: [300000, 1500000, 3000000, 6000000],
  },
  {
    key: "tarom",
    name: "طارم درجه یک",
    image: taromAsset.url,
    prices: [430000, 2150000, 4300000, 8600000],
    oldPrices: [450000, 2250000, 4500000, 9000000],
  },
  {
    key: "hashemi",
    name: "هاشمی درجه یک",
    image: hashemiAsset.url,
    prices: [430000, 2150000, 4300000, 8600000],
    oldPrices: [450000, 2250000, 4500000, 9000000],
  },
  {
    key: "hashemi-doodi",
    name: "هاشمی دودی درجه یک",
    image: doodiAsset.url,
    prices: [480000, 2400000, 4800000, 9600000],
    oldPrices: [500000, 2500000, 5000000, 10000000],
  },
  {
    key: "kesht-dovom-tarom",
    name: "کشت دوم طارم",
    image: kesht2Asset.url,
    prices: [430000, 2150000, 4300000, 8600000],
    oldPrices: [450000, 2250000, 4500000, 9000000],
  },
  {
    key: "shirudi",
    name: "شیرودی درجه یک",
    image: shirudiAsset.url,
    prices: [320000, 1600000, 3200000, 6400000],
    oldPrices: [340000, 1700000, 3400000, 6800000],
  },
  {
    key: "fajr",
    name: "فجر درجه یک",
    image: fajrAsset.url,
    prices: [340000, 1700000, 3400000, 6800000],
    oldPrices: [360000, 1800000, 3600000, 7200000],
  },
  {
    key: "zard-dam",
    name: "زرد دم",
    image: zarddamAsset.url,
    prices: [470000, 2350000, 4700000, 9400000],
    oldPrices: [490000, 2450000, 4900000, 9800000],
  },
  {
    key: "dam-siah",
    name: "دم سیاه",
    image: damsiahAsset.url,
    prices: [490000, 2450000, 4900000, 9800000],
    oldPrices: [510000, 2550000, 5100000, 10200000],
  },
];

const weights: { kg: number; label: string }[] = [
  { kg: 1, label: "۱ کیلویی" },
  { kg: 5, label: "۵ کیلویی" },
  { kg: 10, label: "۱۰ کیلویی" },
  { kg: 20, label: "۲۰ کیلویی" },
];

export const riceSeeds: RiceSeed[] = varieties.flatMap((v) =>
  weights.map((w, i) => ({
    slug: `rice-${v.key}-${w.kg}`,
    title: `برنج ایرانی ${v.name} (${w.label})`,
    brand: "شالیزار گیلان",
    sub: "rice",
    price: v.prices[i]!,
    oldPrice: v.oldPrices[i]!,
    image: v.image,
    weight: `${w.kg} کیلوگرم`,
  })),
);
