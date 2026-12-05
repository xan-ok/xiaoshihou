import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { reviewSupplementAction } from "@/lib/admin-actions";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { items, supplementImages, supplements, users } from "@/db/schema";
import type { Locale } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { publicImageUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    eyebrow: "REVIEW / 审核",
    title: "补充审核",
    intro: "新补充默认不公开，通过后出现在详情页时间线；拒绝后继续隐藏。",
    pending: "待审核",
    pendingCount: "{count} 条待处理",
    supplementedBy: "{name} 补充于",
    approve: "通过并公开",
    reject: "拒绝",
    emptyPending: "暂无待审核补充。",
    recent: "最近审核",
    approved: "已通过",
    rejected: "已拒绝",
    emptyReviewed: "暂无审核记录。",
    viewImage: "查看补充图片 {index}",
    imageAlt: "补充图片 {index}",
  },
  "zh-tw": {
    eyebrow: "REVIEW / 審核",
    title: "補充審核",
    intro: "新補充預設不公開，通過後出現在詳情頁時間軸；拒絕後繼續隱藏。",
    pending: "待審核",
    pendingCount: "{count} 條待處理",
    supplementedBy: "{name} 補充於",
    approve: "通過並公開",
    reject: "拒絕",
    emptyPending: "暫無待審核補充。",
    recent: "最近審核",
    approved: "已通過",
    rejected: "已拒絕",
    emptyReviewed: "暫無審核紀錄。",
    viewImage: "查看補充圖片 {index}",
    imageAlt: "補充圖片 {index}",
  },
  en: {
    eyebrow: "REVIEW",
    title: "Supplement review",
    intro:
      "New supplements stay private by default. Approved ones appear on the detail page timeline; rejected ones stay hidden.",
    pending: "Pending review",
    pendingCount: "{count} waiting",
    supplementedBy: "Supplemented by {name} on",
    approve: "Approve and publish",
    reject: "Reject",
    emptyPending: "No supplements awaiting review.",
    recent: "Recently reviewed",
    approved: "Approved",
    rejected: "Rejected",
    emptyReviewed: "No review history yet.",
    viewImage: "View supplement image {index}",
    imageAlt: "Supplement image {index}",
  },
} as const;

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

export default async function AdminSupplementsPage() {
  const locale = await getLocale();
  const copy = COPY[locale];

  const [pendingRowsRaw, reviewedRowsRaw] = await Promise.all([
    db
      .select({
        id: supplements.id,
        content: supplements.content,
        createdAt: supplements.createdAt,
        itemId: items.id,
        itemTitle: items.title,
        itemTitleEn: items.titleEn,
        itemTitleZhTw: items.titleZhTw,
        username: users.username,
      })
      .from(supplements)
      .innerJoin(items, eq(supplements.itemId, items.id))
      .innerJoin(users, eq(supplements.userId, users.id))
      .where(and(eq(supplements.status, "hidden"), isNull(supplements.reviewedAt)))
      .orderBy(desc(supplements.createdAt)),
    db
      .select({
        id: supplements.id,
        content: supplements.content,
        status: supplements.status,
        reviewedAt: supplements.reviewedAt,
        itemId: items.id,
        itemTitle: items.title,
        itemTitleEn: items.titleEn,
        itemTitleZhTw: items.titleZhTw,
        username: users.username,
      })
      .from(supplements)
      .innerJoin(items, eq(supplements.itemId, items.id))
      .innerJoin(users, eq(supplements.userId, users.id))
      .where(isNotNull(supplements.reviewedAt))
      .orderBy(desc(supplements.reviewedAt))
      .limit(20),
  ]);

  const localizeTitle = <
    T extends {
      itemTitle: string;
      itemTitleEn: string | null;
      itemTitleZhTw: string | null;
    },
  >({
    itemTitleEn,
    itemTitleZhTw,
    ...row
  }: T) => ({
    ...row,
    itemTitle:
      locale === "zh-tw"
        ? (itemTitleZhTw ?? row.itemTitle)
        : locale === "en"
          ? (itemTitleEn ?? row.itemTitle)
          : row.itemTitle,
  });

  const pendingRows = pendingRowsRaw.map(localizeTitle);
  const reviewedRows = reviewedRowsRaw.map(localizeTitle);

  const ids = [...pendingRows, ...reviewedRows].map((row) => row.id);
  const imageRows =
    ids.length > 0
      ? await db
          .select({
            id: supplementImages.id,
            supplementId: supplementImages.supplementId,
            key: supplementImages.key,
          })
          .from(supplementImages)
          .where(inArray(supplementImages.supplementId, ids))
          .orderBy(supplementImages.sortOrder)
      : [];

  const imagesBySupplement = new Map<string, { id: string; url: string }[]>();
  for (const image of imageRows) {
    const list = imagesBySupplement.get(image.supplementId) ?? [];
    list.push({ id: image.id, url: publicImageUrl(image.key) });
    imagesBySupplement.set(image.supplementId, list);
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="eyebrow text-brick">{copy.eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
          <h3 className="font-serif text-2xl font-black text-ink">
            {copy.pending}
          </h3>
          <span className="border-2 border-ink bg-mustard px-2.5 py-0.5 font-mono text-[10px] font-bold">
            {format(copy.pendingCount, { count: pendingRows.length })}
          </span>
        </div>

        {pendingRows.length > 0 ? (
          <div className="mt-3 space-y-4">
            {pendingRows.map((row) => {
              const images = imagesBySupplement.get(row.id) ?? [];
              return (
                <article
                  key={row.id}
                  className="border-[2.5px] border-ink bg-card p-4 shadow-hard-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-2">
                    <span className="text-xs text-ink-muted">
                      {format(copy.supplementedBy, { name: row.username })}{" "}
                      <LocaleLink
                        href={`/item/${row.itemId}#supplements`}
                        className="font-bold text-brick hover:underline"
                      >
                        {row.itemTitle}
                      </LocaleLink>
                    </span>
                    <time
                      className="font-mono text-[10px] text-ink-muted"
                      dateTime={row.createdAt.toISOString()}
                    >
                      {formatDate(row.createdAt, locale)}
                    </time>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink">
                    {row.content}
                  </p>

                  {images.length > 0 ? (
                    <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {images.map((image, index) => (
                        <li
                          key={image.id}
                          className="relative aspect-square overflow-hidden border-2 border-ink"
                        >
                          <a
                            href={image.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={format(copy.viewImage, {
                              index: index + 1,
                            })}
                            className="block h-full w-full"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={image.url}
                              alt={format(copy.imageAlt, { index: index + 1 })}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-3 border-t-2 border-dashed border-ink/25 pt-4">
                    <form action={reviewSupplementAction.bind(null, row.id)}>
                      <input type="hidden" name="decision" value="approve" />
                      <button type="submit" className="btn btn-primary">
                        {copy.approve}
                      </button>
                    </form>
                    <form action={reviewSupplementAction.bind(null, row.id)}>
                      <input type="hidden" name="decision" value="reject" />
                      <button type="submit" className="btn btn-ghost">
                        {copy.reject}
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 border-2 border-dashed border-ink bg-card/60 p-6 text-sm text-ink-muted">
            {copy.emptyPending}
          </p>
        )}
      </section>

      <section>
        <h3 className="border-b-2 border-ink pb-3 font-serif text-2xl font-black text-ink">
          {copy.recent}
        </h3>
        {reviewedRows.length > 0 ? (
          <ul className="mt-3 divide-y divide-ink/20 border-2 border-ink bg-card">
            {reviewedRows.map((row) => (
              <li key={row.id} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-ink">
                    <span className="font-bold">{row.username}</span> ·{" "}
                    <LocaleLink
                      href={`/item/${row.itemId}#supplements`}
                      className="font-bold text-brick hover:underline"
                    >
                      {row.itemTitle}
                    </LocaleLink>
                  </span>
                  <span
                    className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${
                      row.status === "visible"
                        ? "bg-moss text-paper"
                        : "bg-paper-deep text-ink-muted"
                    }`}
                  >
                    {row.status === "visible" ? copy.approved : copy.rejected}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-ink-muted">{row.content}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">{copy.emptyReviewed}</p>
        )}
      </section>
    </div>
  );
}
