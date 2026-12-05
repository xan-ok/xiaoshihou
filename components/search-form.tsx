import { FilterSelect } from "@/components/filter-select";
import {
  CATEGORY_LIST,
  categoryLabel,
  DECADES,
  type CategoryKey,
} from "@/lib/categories";
import { getLocale } from "@/lib/i18n/server";
import { REGION_LIST, regionLabel, type RegionKey } from "@/lib/regions";

const COPY = {
  "zh-cn": {
    searchLabel: "搜索老物件",
    eyebrow: "翻箱倒柜 · 找一件老东西",
    hint: "名称 / 别名 / 旧称呼",
    placeholder: "搪瓷缸、拍洋画、麦乳精……",
    submit: "翻找",
    category: "分类",
    allCategories: "全部分类",
    region: "地区",
    allRegions: "全部地区",
    decade: "年代",
    allDecades: "全部年代",
    extra: "也可以只选分类、地区或年代",
    keyword: "关键词",
    keywordPlaceholder: "物品名称、别名，例如：搪瓷缸",
    all: "全部",
    search: "搜索",
  },
  "zh-tw": {
    searchLabel: "搜尋老物件",
    eyebrow: "翻箱倒櫃 · 找一件老東西",
    hint: "名稱 / 別名 / 舊稱呼",
    placeholder: "搪瓷缸、拍洋畫、麥乳精……",
    submit: "翻找",
    category: "分類",
    allCategories: "全部分類",
    region: "地區",
    allRegions: "全部地區",
    decade: "年代",
    allDecades: "全部年代",
    extra: "也可以只選分類、地區或年代",
    keyword: "關鍵字",
    keywordPlaceholder: "物品名稱、別名，例如：搪瓷缸",
    all: "全部",
    search: "搜尋",
  },
  en: {
    searchLabel: "Search old objects",
    eyebrow: "Dig through the drawers · Find an old thing",
    hint: "Name / alias / old name",
    placeholder: "Enamel mug, paper cards, malted milk…",
    submit: "Search",
    category: "Category",
    allCategories: "All categories",
    region: "Region",
    allRegions: "All regions",
    decade: "Decade",
    allDecades: "All decades",
    extra: "You can also pick only a category, region, or decade",
    keyword: "Keyword",
    keywordPlaceholder: "Name or alias, e.g. enamel mug",
    all: "All",
    search: "Search",
  },
} as const;

type SearchFormProps = {
  keyword?: string;
  category?: CategoryKey;
  region?: RegionKey;
  decade?: number;
  variant?: "hero" | "panel";
};

export async function SearchForm({
  keyword = "",
  category,
  region,
  decade,
  variant = "panel",
}: SearchFormProps) {
  const locale = await getLocale();
  const copy = COPY[locale];

  if (variant === "hero") {
    return (
      <form
        action={`/${locale}/search`}
        method="get"
        role="search"
        aria-label={copy.searchLabel}
        className="flex flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="hero-search-q"
            className="eyebrow text-[9px] tracking-[0.16em] text-mustard sm:text-[0.7rem] sm:tracking-[0.28em]"
          >
            {copy.eyebrow}
          </label>
          <span className="hidden font-mono text-[10px] tracking-[0.18em] text-paper/70 sm:block">
            {copy.hint}
          </span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="flex min-w-0 flex-1 flex-col border-[3px] border-ink bg-card focus-within:ring-4 focus-within:ring-mustard/60 sm:flex-row sm:items-stretch">
            <div className="relative flex min-w-0 flex-1 items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-serif text-2xl font-black text-brick"
              >
                ⌕
              </span>
              <input
                id="hero-search-q"
                type="search"
                name="q"
                defaultValue={keyword}
                placeholder={copy.placeholder}
                className="h-14 w-full border-0 bg-transparent pl-12 pr-3 font-serif text-base font-bold text-ink placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-ink-muted/85 focus:outline-none focus-visible:outline-none sm:text-lg"
              />
            </div>

            <div className="flex flex-wrap items-stretch border-t-2 border-ink sm:flex-nowrap sm:border-l-2 sm:border-t-0">
              <FilterSelect
                name="category"
                label={copy.category}
                placeholder={copy.allCategories}
                defaultValue={category ?? ""}
                options={CATEGORY_LIST.map((item) => ({
                  value: item.key,
                  label: categoryLabel(item.key, locale),
                }))}
                compact
                className="min-w-[30%] flex-1 border-l-2 border-ink/20 first:border-l-0 sm:w-[104px] sm:min-w-0 sm:flex-none sm:border-l-2 sm:border-ink/30"
              />

              <FilterSelect
                name="region"
                label={copy.region}
                placeholder={copy.allRegions}
                defaultValue={region ?? ""}
                options={REGION_LIST.map((item) => ({
                  value: item.key,
                  label: regionLabel(item.key, locale),
                }))}
                compact
                className="min-w-[30%] flex-1 border-l-2 border-ink/20 sm:w-[108px] sm:min-w-0 sm:flex-none"
              />

              <FilterSelect
                name="decade"
                label={copy.decade}
                placeholder={copy.allDecades}
                defaultValue={decade ? String(decade) : ""}
                options={DECADES.map((value) => ({
                  value: String(value),
                  label: `${value}s`,
                }))}
                compact
                align="right"
                className="min-w-[30%] flex-1 border-l-2 border-ink/20 sm:w-[86px] sm:min-w-0 sm:flex-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary h-14 w-full shrink-0 px-8 text-base tracking-[0.15em] sm:w-auto"
          >
            {copy.submit}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      action={`/${locale}/search`}
      method="get"
      role="search"
      aria-label={copy.searchLabel}
      className="hard-frame p-4 sm:p-5"
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_9rem_9rem_8rem_auto] lg:items-end">
        <label className="block min-w-0">
          <span className="field-label">{copy.keyword}</span>
          <input
            type="search"
            name="q"
            defaultValue={keyword}
            placeholder={copy.keywordPlaceholder}
            className="field"
          />
        </label>
        <label className="block min-w-0">
          <span className="field-label">{copy.category}</span>
          <select name="category" defaultValue={category ?? ""} className="field">
            <option value="">{copy.allCategories}</option>
            {CATEGORY_LIST.map((item) => (
              <option key={item.key} value={item.key}>
                {categoryLabel(item.key, locale)}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="field-label">{copy.region}</span>
          <select name="region" defaultValue={region ?? ""} className="field">
            <option value="">{copy.allRegions}</option>
            {REGION_LIST.map((item) => (
              <option key={item.key} value={item.key}>
                {regionLabel(item.key, locale)}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="field-label">{copy.decade}</span>
          <select
            name="decade"
            defaultValue={decade ? String(decade) : ""}
            className="field font-mono"
          >
            <option value="">{copy.all}</option>
            {DECADES.map((value) => (
              <option key={value} value={value}>
                {value}s
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn-primary w-full lg:w-auto">
          {copy.search}
        </button>
      </div>
    </form>
  );
}
