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
    <div className="space-y-7">
      <div>
        <p className="eyebrow text-brick">REVIEW / 审核</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          补充审核
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          新补充默认不公开，通过后出现在详情页时间线；拒绝后继续隐藏。
        </p>
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
          <h3 className="font-serif text-2xl font-black text-ink">待审核</h3>
          <span className="border-2 border-ink bg-mustard px-2.5 py-0.5 font-mono text-[10px] font-bold">
            {pendingRows.length} 条待处理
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
                      <span className="font-bold text-ink">{row.username}</span>{" "}
                      补充于{" "}
                      <Link
                        href={`/item/${row.itemId}#supplements`}
                        className="font-bold text-brick hover:underline"
                      >
                        {row.itemTitle}
                      </Link>
                    </span>
                    <time
                      className="font-mono text-[10px] text-ink-muted"
                      dateTime={row.createdAt.toISOString()}
                    >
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
                          className="relative aspect-square overflow-hidden border-2 border-ink"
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

                  <div className="mt-4 flex flex-wrap gap-3 border-t-2 border-dashed border-ink/25 pt-4">
                    <form action={reviewSupplementAction.bind(null, row.id)}>
                      <input type="hidden" name="decision" value="approve" />
                      <button type="submit" className="btn btn-primary">
                        通过并公开
                      </button>
                    </form>
                    <form action={reviewSupplementAction.bind(null, row.id)}>
                      <input type="hidden" name="decision" value="reject" />
                      <button type="submit" className="btn btn-ghost">
                        拒绝
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 border-2 border-dashed border-ink bg-card/60 p-6 text-sm text-ink-muted">
            暂无待审核补充。
          </p>
        )}
      </section>

      <section>
        <h3 className="border-b-2 border-ink pb-3 font-serif text-2xl font-black text-ink">
          最近审核
        </h3>
        {reviewedRows.length > 0 ? (
          <ul className="mt-3 divide-y divide-ink/20 border-2 border-ink bg-card">
            {reviewedRows.map((row) => (
              <li key={row.id} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-ink">
                    <span className="font-bold">{row.username}</span> ·{" "}
                    <Link
                      href={`/item/${row.itemId}#supplements`}
                      className="font-bold text-brick hover:underline"
                    >
                      {row.itemTitle}
                    </Link>
                  </span>
                  <span
                    className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${
                      row.status === "visible"
                        ? "bg-moss text-paper"
                        : "bg-paper-deep text-ink-muted"
                    }`}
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
