import { CATEGORY_LIST, DECADES, type CategoryKey } from "@/lib/categories";

export function SearchForm({
  keyword = "",
  category,
  decade,
}: {
  keyword?: string;
  category?: CategoryKey;
  decade?: number;
}) {
  return (
    <form
      action="/search"
      method="get"
      className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-end"
    >
      <label className="flex-1 text-sm text-ink">
        <span className="mb-1.5 block text-ink-muted">关键词</span>
        <input
          type="search"
          name="q"
          defaultValue={keyword}
          placeholder="物品名称、别名，例如：搪瓷缸"
          className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink placeholder:text-ink-muted/70 focus:border-brick"
        />
      </label>
      <label className="text-sm text-ink">
        <span className="mb-1.5 block text-ink-muted">分类</span>
        <select
          name="category"
          defaultValue={category ?? ""}
          className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick sm:w-36"
        >
          <option value="">全部分类</option>
          {CATEGORY_LIST.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm text-ink">
        <span className="mb-1.5 block text-ink-muted">年代</span>
        <select
          name="decade"
          defaultValue={decade ? String(decade) : ""}
          className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick sm:w-32"
        >
          <option value="">全部年代</option>
          {DECADES.map((value) => (
            <option key={value} value={value}>
              {value}s
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brick px-5 text-sm font-medium text-white transition-colors hover:bg-brick-deep"
      >
        搜索
      </button>
    </form>
  );
}
