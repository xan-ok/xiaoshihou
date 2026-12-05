import Link from "next/link";
import { desc, inArray, isNotNull, isNull, and, eq } from "drizzle-orm";
import { db } from "@/db";
import { items, supplementImages, supplements, users } from "@/db/schema";
import { publicImageUrl } from "@/lib/storage";
import { reviewSupplementAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminSupplementsPage() {
  const [pendingRows, reviewedRows] = await Promise.all([
    db
      .select({
        id: supplements.id,
        content: supplements.content,
        createdAt: supplements.createdAt,
        itemId: items.id,
        itemTitle: items.title,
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
        username: users.username,
      })
      .from(supplements)
      .innerJoin(items, eq(supplements.itemId, items.id))
      .innerJoin(users, eq(supplements.userId, users.id))
      .where(isNotNull(supplements.reviewedAt))
      .orderBy(desc(supplements.reviewedAt))
      .limit(20),
  ]);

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
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">补充审核</h2>
        <p className="mt-1 text-sm text-ink-muted">
          新补充默认不公开，通过后出现在详情页时间线；拒绝后继续隐藏。
        </p>
      </div>

      <section>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-xl text-ink">待审核</h3>
          <span className="text-xs text-ink-muted">
            {pendingRows.length} 条
          </span>
        </div>

        {pendingRows.length > 0 ? (
          <div className="mt-3 space-y-4">
            {pendingRows.map((row) => {
              const images = imagesBySupplement.get(row.id) ?? [];
              return (
                <article
                  key={row.id}
                  className="rounded-xl border border-line bg-card p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      {row.username} 补充于{" "}
                      <Link
                        href={`/item/${row.itemId}#supplements`}
                        className="text-brick hover:underline"
                      >
                        {row.itemTitle}
                      </Link>
                    </span>
                    <time dateTime={row.createdAt.toISOString()}>
                      {formatDate(row.createdAt)}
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
                          className="relative aspect-square overflow-hidden rounded-lg border border-line"
                        >
                          <a
                            href={image.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`查看补充图片 ${index + 1}`}
                            className="block h-full w-full"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={image.url}
                              alt={`补充图片 ${index + 1}`}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-3">
                    <form action={reviewSupplementAction.bind(null, row.id)}>
                      <input type="hidden" name="decision" value="approve" />
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center rounded-lg bg-brick px-4 text-sm text-white hover:bg-brick-deep"
                      >
                        通过并公开
                      </button>
                    </form>
                    <form action={reviewSupplementAction.bind(null, row.id)}>
                      <input type="hidden" name="decision" value="reject" />
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm text-ink-muted hover:border-brick hover:text-brick"
                      >
                        拒绝
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-line bg-card/60 p-5 text-sm text-ink-muted">
            暂无待审核补充。
          </p>
        )}
      </section>

      <section>
        <h3 className="font-serif text-xl text-ink">最近审核</h3>
        {reviewedRows.length > 0 ? (
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
            {reviewedRows.map((row) => (
              <li key={row.id} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-ink">
                    {row.username} ·{" "}
                    <Link
                      href={`/item/${row.itemId}#supplements`}
                      className="text-brick hover:underline"
                    >
                      {row.itemTitle}
                    </Link>
                  </span>
                  <span
                    className={
                      row.status === "visible"
                        ? "text-green-700"
                        : "text-ink-muted"
                    }
                  >
                    {row.status === "visible" ? "已通过" : "已拒绝"}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-ink-muted">{row.content}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">暂无审核记录。</p>
        )}
      </section>
    </div>
  );
}
