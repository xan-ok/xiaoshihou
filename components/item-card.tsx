import Image from "next/image";
import Link from "next/link";
import { CATEGORY_MAP } from "@/lib/categories";
import type { ItemListItem } from "@/lib/items";

function yearLabel(yearStart: number, yearEnd: number) {
  return yearStart === yearEnd ? `${yearStart}` : `${yearStart}–${yearEnd}`;
}

export function ItemCard({ item }: { item: ItemListItem }) {
  const category = CATEGORY_MAP[item.category];

  return (
    <Link
      href={`/item/${item.id}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-card transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#f7ebdd,#efe3d6)]">
        {item.coverImageUrl ? (
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span
            aria-hidden="true"
            className="font-serif text-5xl text-brick/70 transition-transform duration-300 group-hover:scale-105"
          >
            {category.char}
          </span>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-1 text-xs text-ink-muted">
          {category.label}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-paper/90 px-2.5 py-1 font-mono text-xs text-ink-muted">
          {yearLabel(item.yearStart, item.yearEnd)}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-serif text-lg text-ink transition-colors group-hover:text-brick">
          {item.title}
        </h3>
        {item.summary ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-ink-muted">
            {item.summary}
          </p>
        ) : null}
        {item.tags.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {item.tags.slice(0, 3).map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}
