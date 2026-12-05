import type { Locale, LocalizedCopy } from "./i18n/config";

export const CATEGORY_KEYS = ["used", "play", "eat", "watch"] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

type CategoryMeta = {
  key: CategoryKey;
  label: LocalizedCopy<string>;
  char: LocalizedCopy<string>;
  description: LocalizedCopy<string>;
  tone: string;
  soft: string;
};

export const CATEGORY_MAP: Record<CategoryKey, CategoryMeta> = {
  used: {
    key: "used",
    label: { "zh-cn": "用的", "zh-tw": "用的", en: "Everyday" },
    char: { "zh-cn": "用", "zh-tw": "用", en: "U" },
    description: {
      "zh-cn": "器物、家电与日常家什",
      "zh-tw": "器物、家電與日常家什",
      en: "Tools, appliances, and household things",
    },
    tone: "bg-brick text-paper",
    soft: "bg-brick/10",
  },
  play: {
    key: "play",
    label: { "zh-cn": "玩的", "zh-tw": "玩的", en: "Play" },
    char: { "zh-cn": "玩", "zh-tw": "玩", en: "P" },
    description: {
      "zh-cn": "玩具、线下游戏与红白机",
      "zh-tw": "玩具、線下遊戲與紅白機",
      en: "Toys, outdoor games, and consoles",
    },
    tone: "bg-navy text-paper",
    soft: "bg-navy/10",
  },
  eat: {
    key: "eat",
    label: { "zh-cn": "吃的", "zh-tw": "吃的", en: "Snacks" },
    char: { "zh-cn": "吃", "zh-tw": "吃", en: "E" },
    description: {
      "zh-cn": "零食、冷饮与校门口的味道",
      "zh-tw": "零食、冷飲與校門口的味道",
      en: "Snacks, cold drinks, and school-gate treats",
    },
    tone: "bg-mustard text-ink",
    soft: "bg-mustard/20",
  },
  watch: {
    key: "watch",
    label: { "zh-cn": "看的听的", "zh-tw": "看的聽的", en: "Watch & Listen" },
    char: { "zh-cn": "听", "zh-tw": "聽", en: "W" },
    description: {
      "zh-cn": "动画、儿歌与老广告",
      "zh-tw": "動畫、兒歌與老廣告",
      en: "Cartoons, children's songs, and old ads",
    },
    tone: "bg-moss text-paper",
    soft: "bg-moss/10",
  },
};

export const CATEGORY_LIST = CATEGORY_KEYS.map((key) => CATEGORY_MAP[key]);

export const DECADES = [
  1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000,
] as const;

export function isCategoryKey(value: string): value is CategoryKey {
  return (CATEGORY_KEYS as readonly string[]).includes(value);
}

export function parseDecade(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const decade = Number(value);
  return DECADES.includes(decade as (typeof DECADES)[number])
    ? decade
    : undefined;
}

export function categoryLabel(key: CategoryKey, locale: Locale): string {
  return CATEGORY_MAP[key].label[locale];
}

export function categoryChar(key: CategoryKey, locale: Locale): string {
  return CATEGORY_MAP[key].char[locale];
}

export function categoryDescription(key: CategoryKey, locale: Locale): string {
  return CATEGORY_MAP[key].description[locale];
}
