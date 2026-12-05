import Image from "next/image";
import { LocaleLink } from "@/components/locale-link";
import {
  CATEGORY_MAP,
  categoryChar,
  categoryLabel,
} from "@/lib/categories";
import { getLocale } from "@/lib/i18n/server";
import type { ItemListItem } from "@/lib/items";
import { regionLabel } from "@/lib/regions";

function yearLabel(yearStart: number, yearEnd: number) {
  return yearStart === yearEnd ? `${yearStart}` : `${yearStart}–${yearEnd}`;
}

const COPY = {
  "zh-cn": { view: "查看档案" },
  "zh-tw": { view: "查看檔案" },
  en: { view: "View archive" },
} as const;

export async function ItemCard({
  item,
  index,
}: {
  item: ItemListItem;
  index?: number;
}) {
  const locale = await getLocale();
  const copy = COPY[locale];

  return (
    <LocaleLink
      href={`/item/${item.id}`}
      className="group relative flex flex-col border-[2.5px] border-ink bg-card shadow-hard transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-lg focus-visible:-translate-x-1 focus-visible:-translate-y-1 focus-visible:shadow-hard-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b-[2.5px] border-ink bg-[linear-gradient(135deg,#f7ebdd,#e5d3b3)]">
        {item.coverImageUrl ? (
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span
            aria-hidden="true"
            className="font-serif text-6xl font-black text-brick/60 transition-transform duration-300 group-hover:scale-105"
          >
            {categoryChar(item.category, locale)}
          </span>
        )}

        <span
          className={`absolute left-2.5 top-2.5 border-2 border-ink px-2 py-1 text-[11px] font-bold tracking-wide ${CATEGORY_MAP[item.category].tone}`}
        >
          {categoryLabel(item.category, locale)}
        </span>

        {typeof index === "number" ? (
          <span className="absolute right-2.5 top-2.5 border-2 border-ink bg-card px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">
            NO.{String(index + 1).padStart(2, "0")}
          </span>
        ) : null}

        <span className="absolute bottom-0 left-0 border-r-2 border-t-2 border-ink bg-card px-2 py-1 font-mono text-[10px] font-bold tracking-wide text-ink-muted">
          {regionLabel(item.region, locale)}
        </span>
        <span className="absolute bottom-0 right-0 border-l-2 border-t-2 border-ink bg-card px-2.5 py-1 font-mono text-xs font-bold tracking-tight text-ink">
          {yearLabel(item.yearStart, item.yearEnd)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-serif text-lg font-black leading-snug text-ink transition-colors group-hover:text-brick">
          {item.title}
        </h3>
        {item.summary ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-ink-muted">
            {item.summary}
          </p>
        ) : null}
        {item.tags.length > 0 ? (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-3">
            {item.tags.slice(0, 3).map((tag) => (
              <li
                key={tag}
                className="border border-ink/35 bg-paper/60 px-1.5 py-0.5 text-[10px] font-medium text-ink-muted"
              >
                #{tag}
              </li>
            ))}
          </ul>
        ) : null}
        <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-brick">
          {copy.view}
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      </div>
    </LocaleLink>
  );
}
