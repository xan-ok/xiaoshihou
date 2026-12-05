export const CATEGORY_KEYS = ["used", "play", "eat", "watch"] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_MAP: Record<
  CategoryKey,
  {
    key: CategoryKey;
    label: string;
    char: string;
    description: string;
    tone: string;
    soft: string;
  }
> = {
  used: {
    key: "used",
    label: "用的",
    char: "用",
    description: "器物、家电与日常家什",
    tone: "bg-brick text-paper",
    soft: "bg-brick/10",
  },
  play: {
    key: "play",
    label: "玩的",
    char: "玩",
    description: "玩具、线下游戏与红白机",
    tone: "bg-navy text-paper",
    soft: "bg-navy/10",
  },
  eat: {
    key: "eat",
    label: "吃的",
    char: "吃",
    description: "零食、冷饮与校门口的味道",
    tone: "bg-mustard text-ink",
    soft: "bg-mustard/20",
  },
  watch: {
    key: "watch",
    label: "看的听的",
    char: "听",
    description: "动画、儿歌与老广告",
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
