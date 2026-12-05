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

export const REGION_MAP: Record<
  RegionKey,
  { key: RegionKey; label: string; short: string }
> = {
  mainland: { key: "mainland", label: "中国大陆", short: "大陆" },
  hong_kong: { key: "hong_kong", label: "中国香港", short: "香港" },
  taiwan: { key: "taiwan", label: "中国台湾", short: "台湾" },
  usa: { key: "usa", label: "美国", short: "美国" },
  japan: { key: "japan", label: "日本", short: "日本" },
  uk: { key: "uk", label: "英国", short: "英国" },
  korea: { key: "korea", label: "韩国", short: "韩国" },
  southeast_asia: {
    key: "southeast_asia",
    label: "东南亚",
    short: "东南亚",
  },
  other: { key: "other", label: "其他", short: "其他" },
};

export const REGION_LIST = REGION_KEYS.map((key) => REGION_MAP[key]);

export function isRegionKey(value: string): value is RegionKey {
  return (REGION_KEYS as readonly string[]).includes(value);
}

export function parseRegion(value: string | undefined): RegionKey | undefined {
  if (!value) return undefined;
  return isRegionKey(value) ? value : undefined;
}

/** 把搜索词映射到地区键，便于用「香港」「美国」等名称直接命中条目。 */
export function matchRegionKeys(keyword: string): RegionKey[] {
  const normalized = keyword.trim();
  if (normalized.length < 2) return [];

  return REGION_LIST.filter(
    (region) =>
      region.label.includes(normalized) ||
      region.short.includes(normalized) ||
      normalized.includes(region.short),
  ).map((region) => region.key);
}
