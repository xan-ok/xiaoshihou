import type { Locale, LocalizedCopy } from "./i18n/config";

export const REGION_KEYS = [
  "mainland",
  "hong_kong",
  "taiwan",
  "usa",
  "japan",
  "uk",
  "korea",
  "southeast_asia",
  "other",
] as const;

export type RegionKey = (typeof REGION_KEYS)[number];

type RegionMeta = {
  key: RegionKey;
  label: LocalizedCopy<string>;
  short: LocalizedCopy<string>;
};

export const REGION_MAP: Record<RegionKey, RegionMeta> = {
  mainland: {
    key: "mainland",
    label: { "zh-cn": "中国大陆", "zh-tw": "中國大陸", en: "Mainland China" },
    short: { "zh-cn": "大陆", "zh-tw": "大陸", en: "Mainland" },
  },
  hong_kong: {
    key: "hong_kong",
    label: { "zh-cn": "中国香港", "zh-tw": "中國香港", en: "Hong Kong" },
    short: { "zh-cn": "香港", "zh-tw": "香港", en: "Hong Kong" },
  },
  taiwan: {
    key: "taiwan",
    label: { "zh-cn": "中国台湾", "zh-tw": "中國台灣", en: "Taiwan" },
    short: { "zh-cn": "台湾", "zh-tw": "台灣", en: "Taiwan" },
  },
  usa: {
    key: "usa",
    label: { "zh-cn": "美国", "zh-tw": "美國", en: "United States" },
    short: { "zh-cn": "美国", "zh-tw": "美國", en: "USA" },
  },
  japan: {
    key: "japan",
    label: { "zh-cn": "日本", "zh-tw": "日本", en: "Japan" },
    short: { "zh-cn": "日本", "zh-tw": "日本", en: "Japan" },
  },
  uk: {
    key: "uk",
    label: { "zh-cn": "英国", "zh-tw": "英國", en: "United Kingdom" },
    short: { "zh-cn": "英国", "zh-tw": "英國", en: "UK" },
  },
  korea: {
    key: "korea",
    label: { "zh-cn": "韩国", "zh-tw": "韓國", en: "South Korea" },
    short: { "zh-cn": "韩国", "zh-tw": "韓國", en: "Korea" },
  },
  southeast_asia: {
    key: "southeast_asia",
    label: { "zh-cn": "东南亚", "zh-tw": "東南亞", en: "Southeast Asia" },
    short: { "zh-cn": "东南亚", "zh-tw": "東南亞", en: "SE Asia" },
  },
  other: {
    key: "other",
    label: { "zh-cn": "其他", "zh-tw": "其他", en: "Other" },
    short: { "zh-cn": "其他", "zh-tw": "其他", en: "Other" },
  },
};

export const REGION_LIST = REGION_KEYS.map((key) => REGION_MAP[key]);

export function isRegionKey(value: string): value is RegionKey {
  return (REGION_KEYS as readonly string[]).includes(value);
}

export function parseRegion(value: string | undefined): RegionKey | undefined {
  if (!value) return undefined;
  return isRegionKey(value) ? value : undefined;
}

export function regionLabel(key: RegionKey, locale: Locale): string {
  return REGION_MAP[key].label[locale];
}

export function regionShort(key: RegionKey, locale: Locale): string {
  return REGION_MAP[key].short[locale];
}

/** 把搜索词映射到地区键，三语名称都能命中条目。 */
export function matchRegionKeys(keyword: string): RegionKey[] {
  const normalized = keyword.trim();
  if (normalized.length < 2) return [];

  return REGION_LIST.filter((region) => {
    const names = [
      ...Object.values(region.label),
      ...Object.values(region.short),
    ];
    return names.some(
      (name) => name.includes(normalized) || normalized.includes(name),
    );
  }).map((region) => region.key);
}
