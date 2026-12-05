import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ne } from "drizzle-orm";
import { Avatar } from "@/components/avatar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/db";
import { comments, items, supplements } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { publicImageUrl } from "@/lib/storage";
import { updateProfileAction } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "个人中心 · 小时候",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
  }).format(date);
}

const itemStatusLabels: Record<string, string> = {
  draft: "草稿",
  published: "已发布",
  offline: "已下线",
};

function itemStatusClass(status: string) {
  if (status === "published") return "text-green-700";
  if (status === "offline") return "text-brick";
  return "text-ink-muted";
}

function supplementStatusLabel(status: string, reviewedAt: Date | null) {
  if (status === "visible") return "已通过";
  if (!reviewedAt) return "待审核";
  return "已拒绝";
}

function categoryLabel(category: string) {
  return (
    {
      used: "用的",
      play: "玩的",
      eat: "吃的",
      watch: "看的听的",
    }[category] ?? category
  );
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const search = await searchParams;
  const user = await getSessionUser();

  if (!user) {
    return (
      <>
        <SiteHeader />
        <main id="main" className="flex-1">
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <p className="rounded-xl border border-line bg-card p-6 text-ink">
              请先{" "}
              <Link href="/login?next=/me" className="text-brick hover:underline">
                登录
              </Link>
              ，再查看个人中心。
            </p>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const [itemRows, supplementRows, commentRows] = await Promise.all([
    db
      .select({
        id: items.id,
        title: items.title,
        category: items.category,
        status: items.status,
        coverImageKey: items.coverImageKey,
        createdAt: items.createdAt,
      })
      .from(items)
      .where(eq(items.createdBy, user.id))
      .orderBy(desc(items.createdAt)),
    db
      .select({
        id: supplements.id,
        content: supplements.content,
        status: supplements.status,
        reviewedAt: supplements.reviewedAt,
        createdAt: supplements.createdAt,
        itemId: items.id,
        itemTitle: items.title,
      })
      .from(supplements)
      .innerJoin(items, eq(supplements.itemId, items.id))
      .where(eq(supplements.userId, user.id))
      .orderBy(desc(supplements.createdAt)),
    db
      .select({
        id: comments.id,
        content: comments.content,
        status: comments.status,
        createdAt: comments.createdAt,
        itemId: items.id,
        itemTitle: items.title,
      })
      .from(comments)
      .innerJoin(items, eq(comments.itemId, items.id))
      .where(and(eq(comments.userId, user.id), ne(comments.status, "deleted")))
      .orderBy(desc(comments.createdAt)),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
          <section className="rounded-2xl border border-line bg-card p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar
                username={user.username}
                avatarKey={user.avatarKey}
                size={72}
              />
              <div>
                <h1 className="font-serif text-2xl text-ink sm:text-3xl">
                  {user.username}
                </h1>
                <p className="mt-1 text-sm text-ink-muted">
                  {user.role === "admin" ? "管理员" : "普通用户"} · 注册于
                  小时候
                </p>
              </div>
            </div>

            {user.bio ? (
              <p className="mt-4 whitespace-pre-line rounded-xl border border-line bg-paper p-4 text-sm leading-7 text-ink">
                {user.bio}
              </p>
            ) : (
              <p className="mt-4 text-sm text-ink-muted">
                还没有个人介绍，可以在下面补充。
              </p>
            )}

            {search.ok ? (
              <p
                role="status"
                className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
              >
                个人资料已更新。
              </p>
            ) : null}

            {search.error ? (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {search.error}
              </p>
            ) : null}

            <form
              action={updateProfileAction}
              className="mt-5 space-y-4 border-t border-line pt-5"
            >
              <label className="block text-sm text-ink">
                <span className="mb-1.5 block text-ink-muted">
                  个人介绍（最多 500 字）
                </span>
                <textarea
                  name="bio"
                  rows={3}
                  maxLength={500}
                  defaultValue={user.bio ?? ""}
                  placeholder="介绍一下你和这些老物件的故事……"
                  className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 leading-7 text-ink placeholder:text-ink-muted/70 focus:border-brick"
                />
              </label>

              <label className="block text-sm text-ink">
                <span className="mb-1.5 block text-ink-muted">
                  头像（可选，jpg/png/webp，≤5MB）
                </span>
                <input
                  name="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="block min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-brick file:px-3 file:py-2 file:text-sm file:text-white"
                />
              </label>

              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-lg bg-brick px-5 text-sm text-white transition-colors hover:bg-brick-deep"
              >
                保存资料
              </button>
            </form>
          </section>

          <section aria-labelledby="my-items">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="my-items" className="font-serif text-2xl text-ink">
                我的投稿
              </h2>
              <span className="text-xs text-ink-muted">
                {itemRows.length} 条
              </span>
            </div>
            {itemRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {itemRows.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-line bg-card p-3"
                  >
                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-[linear-gradient(135deg,#f7ebdd,#efe3d6)]">
                      {item.coverImageKey ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={publicImageUrl(item.coverImageKey)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-serif text-xl text-brick/70">
                          {categoryLabel(item.category).slice(0, 1)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/item/${item.id}`}
                        className="block truncate font-medium text-ink hover:text-brick"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 text-xs text-ink-muted">
                        {categoryLabel(item.category)} ·{" "}
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-xs ${itemStatusClass(item.status)}`}
                    >
                      {itemStatusLabels[item.status] ?? item.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-line bg-card/60 p-5 text-sm text-ink-muted">
                还没有投稿，去{" "}
                <Link href="/submit" className="text-brick hover:underline">
                  发布第一条
                </Link>
                。
              </p>
            )}
          </section>

          <section aria-labelledby="my-supplements">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="my-supplements" className="font-serif text-2xl text-ink">
                我的补充
              </h2>
              <span className="text-xs text-ink-muted">
                {supplementRows.length} 条
              </span>
            </div>
            {supplementRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {supplementRows.map((row) => {
                  const label = supplementStatusLabel(
                    row.status,
                    row.reviewedAt,
                  );
                  return (
                    <li
                      key={row.id}
                      className="rounded-xl border border-line bg-card p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-muted">
                        <Link
                          href={`/item/${row.itemId}#supplements`}
                          className="text-brick hover:underline"
                        >
                          {row.itemTitle}
                        </Link>
                        <span
                          className={
                            label === "已通过"
                              ? "text-green-700"
                              : label === "待审核"
                                ? "text-brick"
                                : "text-ink-muted"
                          }
                        >
                          {label}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-ink">
                        {row.content}
                      </p>
                      <p className="mt-2 text-xs text-ink-muted">
                        {formatDate(row.createdAt)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-line bg-card/60 p-5 text-sm text-ink-muted">
                还没有提交过补充。
              </p>
            )}
          </section>

          <section aria-labelledby="my-comments">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="my-comments" className="font-serif text-2xl text-ink">
                我的评论
              </h2>
              <span className="text-xs text-ink-muted">
                {commentRows.length} 条
              </span>
            </div>
            {commentRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {commentRows.map((row) => (
                  <li
                    key={row.id}
                    className="rounded-xl border border-line bg-card p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-muted">
                      <Link
                        href={`/item/${row.itemId}#comments`}
                        className="text-brick hover:underline"
                      >
                        {row.itemTitle}
                      </Link>
                      <span>
                        {row.status === "hidden" ? "已隐藏" : "正常"} ·{" "}
                        {formatDate(row.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-ink">
                      {row.content || "（图片评论）"}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-line bg-card/60 p-5 text-sm text-ink-muted">
                还没有发表过评论。
              </p>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
