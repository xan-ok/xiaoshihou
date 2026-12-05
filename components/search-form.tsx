import { CATEGORY_LIST, DECADES, type CategoryKey } from "@/lib/categories";
import { FilterSelect } from "@/components/filter-select";
import { REGION_LIST, type RegionKey } from "@/lib/regions";

type SearchFormProps = {
  keyword?: string;
  category?: CategoryKey;
  region?: RegionKey;
  decade?: number;
  variant?: "hero" | "panel";
};

export function SearchForm({
  keyword = "",
  category,
  region,
  decade,
  variant = "panel",
}: SearchFormProps) {
  if (variant === "hero") {
    return (
      <form
        action="/search"
        method="get"
        role="search"
        aria-label="搜索老物件"
        className="flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="hero-search-q"
            className="eyebrow text-mustard"
          >
            翻箱倒柜 · 找一件老东西
          </label>
          <span className="hidden font-mono text-[10px] tracking-[0.18em] text-paper/70 sm:block">
            名称 / 别名 / 旧称呼
          </span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative min-w-0 flex-1">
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
              placeholder="搪瓷缸、拍洋画、麦乳精……"
              className="h-14 w-full border-[3px] border-ink bg-card pl-12 pr-4 font-serif text-base font-bold text-ink placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-ink-muted/85 focus:outline-none focus:ring-4 focus:ring-mustard/70 sm:text-lg"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary h-14 shrink-0 px-8 text-base tracking-[0.15em]"
          >
            翻找
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            name="category"
            label="分类"
            placeholder="全部分类"
            defaultValue={category ?? ""}
            options={CATEGORY_LIST.map((item) => ({
              value: item.key,
              label: item.label,
            }))}
            dark
            className="w-32"
          />

          <FilterSelect
            name="region"
            label="地区"
            placeholder="全部地区"
            defaultValue={region ?? ""}
            options={REGION_LIST.map((item) => ({
              value: item.key,
              label: item.label,
            }))}
            dark
            className="w-32"
          />

          <FilterSelect
            name="decade"
            label="年代"
            placeholder="全部年代"
            defaultValue={decade ? String(decade) : ""}
            options={DECADES.map((value) => ({
              value: String(value),
              label: `${value}s`,
            }))}
            dark
            className="w-32"
          />

          <span className="font-mono text-[10px] tracking-[0.14em] text-paper/70">
            也可以只选分类、地区或年代
          </span>
        </div>
      </form>
    );
  }

  return (
    <form
      action="/search"
      method="get"
      role="search"
      aria-label="搜索老物件"
      className="hard-frame p-4 sm:p-5"
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_9rem_9rem_8rem_auto] lg:items-end">
        <label className="block min-w-0">
          <span className="field-label">关键词</span>
          <input
            type="search"
            name="q"
            defaultValue={keyword}
            placeholder="物品名称、别名，例如：搪瓷缸"
            className="field"
          />
        </label>
        <label className="block min-w-0">
          <span className="field-label">分类</span>
          <select name="category" defaultValue={category ?? ""} className="field">
            <option value="">全部分类</option>
            {CATEGORY_LIST.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="field-label">地区</span>
          <select name="region" defaultValue={region ?? ""} className="field">
            <option value="">全部地区</option>
            {REGION_LIST.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="field-label">年代</span>
          <select
            name="decade"
            defaultValue={decade ? String(decade) : ""}
            className="field font-mono"
          >
            <option value="">全部</option>
            {DECADES.map((value) => (
              <option key={value} value={value}>
                {value}s
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn-primary w-full lg:w-auto">
          搜索
        </button>
      </div>
    </form>
  );
}
