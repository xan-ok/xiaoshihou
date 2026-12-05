import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ne } from "drizzle-orm";
import { markAllMessagesReadAction, markMessageReadAction } from "./actions";
import { ProfileEditor } from "@/components/profile-editor";
import { ItemCard } from "@/components/item-card";
import { DeleteAccountCard } from "@/components/delete-account-card";
import { BadgeList, LevelProgressCard } from "@/components/user-badges";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/db";
import { comments, items, supplements } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { listFavoriteItems } from "@/lib/favorites";
import { countUnreadMessages, listUserMessages } from "@/lib/messages";
import { listFavoritePosts, listUserPosts } from "@/lib/posts";
import { getUserApprovedCount } from "@/lib/public-users";
import { publicImageUrl } from "@/lib/storage";
import { displayUsername } from "@/lib/user-display";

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
  pending: "待审核",
  published: "已发布",
  offline: "已下线",
};

function itemStatusClass(status: string) {
  if (status === "published") return "bg-moss text-paper";
  if (status === "offline") return "bg-brick text-paper";
  if (status === "pending") return "bg-mustard text-ink";
  return "bg-paper-deep text-ink-muted";
}

function supplementStatus(status: string, reviewedAt: Date | null) {
  if (status === "visible") {
    return { label: "已通过", className: "bg-moss text-paper" };
  }
  if (!reviewedAt) {
    return { label: "待审核", className: "bg-mustard text-ink" };
  }
  return { label: "已拒绝", className: "bg-paper-deep text-ink-muted" };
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

const postStatusLabels: Record<string, string> = {
  visible: "已公开",
  hidden: "已隐藏",
  deleted: "已删除",
};

function postStatusClass(status: string) {
  if (status === "visible") return "bg-moss text-paper";
  if (status === "hidden") return "bg-mustard text-ink";
  return "bg-brick text-paper";
}

function SectionHeading({
  id,
  index,
  title,
  count,
}: {
  id: string;
  index: string;
  title: string;
  count: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
      <h2 id={id} className="flex items-baseline gap-2.5">
        <span className="font-mono text-xs font-black text-brick">{index}</span>
        <span className="font-serif text-2xl font-black text-ink">{title}</span>
      </h2>
      <span className="border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold">
        {count} 条
      </span>
    </div>
  );
}

function EmptyLine({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
      {children}
    </p>
  );
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{
    submitted?: string;
    deleteError?: string;
    inbox?: string;
  }>;
}) {
  const user = await getSessionUser();
  const search = await searchParams;

  if (!user) {
    return (
      <>
        <SiteHeader />
        <main id="main" className="flex-1">
          <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
            <div className="border-[2.5px] border-ink bg-card p-8 text-center shadow-hard-lg">
              <span className="stamp text-brick">MEMBERS ONLY</span>
              <h1 className="mt-4 font-serif text-3xl font-black text-ink">
                先登录，再打开你的档案袋
              </h1>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                个人中心里放着你的投稿、补充与评论。
              </p>
              <Link href="/login?next=/me" className="btn btn-primary mt-6">
                去登录
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const [
    itemRows,
    favoriteRows,
    supplementRows,
    commentRows,
    postRows,
    favoritePostRows,
    approvedCount,
    inboxRows,
    unreadCount,
  ] = await Promise.all([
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
    listFavoriteItems(user.id),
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
    listUserPosts(user.id),
    listFavoritePosts(user.id),
    getUserApprovedCount(user.id),
    listUserMessages(user.id),
    countUnreadMessages(user.id),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl space-y-9 px-4 py-8 sm:px-6 sm:py-12">
          <ProfileEditor
            username={user.username}
            role={user.role}
            initialBio={user.bio ?? ""}
            initialAvatarUrl={
              user.avatarKey ? publicImageUrl(user.avatarKey) : null
            }
            initialBirthday={user.birthday}
          />

          <section
            aria-label="我的档案标签"
            className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
          >
            <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-6">
              <span className="stamp text-ink-muted">ARCHIVE BADGES</span>
              <h2 className="mt-2 font-serif text-2xl font-black text-ink">
                我的档案标签
              </h2>
              <div className="mt-4">
                <BadgeList
                  birthday={user.birthday}
                  approvedCount={approvedCount}
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-ink-muted">
                年代标签只由出生年份生成，不展示具体生日；等级标签只统计审核通过的投稿。
              </p>
              <Link
                href={`/u/${encodeURIComponent(user.username)}`}
                className="mt-4 inline-flex min-h-11 items-center border-b-2 border-ink text-sm font-bold text-ink hover:border-brick hover:text-brick"
              >
                查看我的公开主页 →
              </Link>
            </div>
            <LevelProgressCard approvedCount={approvedCount} />
          </section>

          <section
            id="inbox-section"
            aria-labelledby="inbox"
            className="scroll-mt-24"
          >
            <SectionHeading
              id="inbox"
              index="INBOX"
              title="收件箱"
              count={inboxRows.length}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted">
                未读 {unreadCount} 封 · 共 {inboxRows.length} 封
              </p>
              {unreadCount > 0 ? (
                <form action={markAllMessagesReadAction}>
                  <button type="submit" className="btn btn-ghost">
                    全部标为已读
                  </button>
                </form>
              ) : null}
            </div>

            {search.inbox === "read" ? (
              <p role="status" className="notice notice-success mt-3">
                已标记为已读。
              </p>
            ) : null}
            {search.inbox === "allread" ? (
              <p role="status" className="notice notice-success mt-3">
                全部站内信已标记为已读。
              </p>
            ) : null}

            {inboxRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {inboxRows.map((message) => (
                  <li
                    key={message.id}
                    className={`border-2 border-ink p-4 shadow-hard-sm ${
                      message.readAt ? "bg-card" : "bg-mustard/15"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${
                            message.readAt
                              ? "bg-paper-deep text-ink-muted"
                              : "bg-brick text-paper"
                          }`}
                        >
                          {message.readAt ? "已读" : "未读"}
                        </span>
                        {message.isBroadcast ? (
                          <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                            全站广播
                          </span>
                        ) : null}
                        <span className="font-mono text-[10px] text-ink-muted">
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                      {!message.readAt ? (
                        <form
                          action={markMessageReadAction.bind(null, message.id)}
                        >
                          <button
                            type="submit"
                            className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-[11px] font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                          >
                            标记已读
                          </button>
                        </form>
                      ) : null}
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-black text-ink">
                      {message.title}
                    </h3>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-muted">
                      {message.content}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyLine>收件箱还是空的。管理员发送的站内信会出现在这里。</EmptyLine>
            )}
          </section>

          {search.submitted === "pending" ? (
            <p role="status" className="notice notice-muted">
              投稿已提交，管理员审核通过后才会公开。可以在下方「我的投稿」查看状态。
            </p>
          ) : null}

          {search.deleteError ? (
            <p role="alert" className="notice notice-danger">
              注销失败：{search.deleteError}
            </p>
          ) : null}

          <section aria-labelledby="my-items">
            <SectionHeading
              id="my-items"
              index="01"
              title="我的投稿"
              count={itemRows.length}
            />
            {itemRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {itemRows.map((item) => (
                  <li key={item.id} className="ledger-row">
                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border-2 border-ink bg-[linear-gradient(135deg,#f7ebdd,#e5d3b3)]">
                      {item.coverImageKey ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={publicImageUrl(item.coverImageKey)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-serif text-xl font-black text-brick/70">
                          {categoryLabel(item.category).slice(0, 1)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/item/${item.id}`}
                        className="block truncate font-bold text-ink hover:text-brick"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        {categoryLabel(item.category)} ·{" "}
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${itemStatusClass(
                        item.status,
                      )}`}
                    >
                      {itemStatusLabels[item.status] ?? item.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyLine>
                还没有投稿，去{" "}
                <Link
                  href="/submit"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  发布第一条
                </Link>
                。
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-posts">
            <SectionHeading
              id="my-posts"
              index="02"
              title="我的帖子"
              count={postRows.length}
            />
            {postRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {postRows.map((post) => (
                  <li key={post.id} className="ledger-row">
                    <div className="min-w-0 flex-1">
                      {post.status === "visible" ? (
                        <Link
                          href={`/plaza/${post.id}`}
                          className="block truncate font-bold text-ink hover:text-brick"
                        >
                          {post.title}
                        </Link>
                      ) : (
                        <span className="block truncate font-bold text-ink-muted">
                          {post.title}
                        </span>
                      )}
                      <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        广场 · {formatDate(post.createdAt)} · 看过{" "}
                        {post.viewCount} · 记得 {post.likeCount} · 回应{" "}
                        {post.commentCount}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${postStatusClass(
                        post.status,
                      )}`}
                    >
                      {postStatusLabels[post.status] ?? post.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyLine>
                还没有在广场发过帖子，去{" "}
                <Link
                  href="/plaza/new"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  发一条往事
                </Link>
                。
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-favorites">
            <SectionHeading
              id="my-favorites"
              index="03"
              title="我的旧藏"
              count={favoriteRows.length}
            />
            {favoriteRows.length > 0 ? (
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteRows.map((item, index) => (
                  <ItemCard key={item.id} item={item} index={index} />
                ))}
              </div>
            ) : (
              <EmptyLine>
                还没有收进旧藏。去{" "}
                <Link
                  href="/"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  首页翻翻
                </Link>
                ，在详情页点「收进旧藏」。
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-post-favorites">
            <SectionHeading
              id="my-post-favorites"
              index="04"
              title="帖子旧藏"
              count={favoritePostRows.length}
            />
            {favoritePostRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {favoritePostRows.map((post) => (
                  <li key={post.id} className="ledger-row">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/plaza/${post.id}`}
                        className="block truncate font-bold text-ink hover:text-brick"
                      >
                        {post.title}
                      </Link>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        发帖人 {displayUsername(post.username, post.deletedAt)} ·
                        收于 {formatDate(post.favoritedAt)} · 记得{" "}
                        {post.likeCount} · 回应 {post.commentCount}
                      </p>
                    </div>
                    <span className="shrink-0 border-2 border-ink bg-mustard px-2 py-0.5 text-[10px] font-bold text-ink">
                      已收进旧藏
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyLine>
                还没有收进旧藏的帖子。去{" "}
                <Link
                  href="/plaza"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  怀旧广场
                </Link>
                逛逛，在帖子详情页点「收进旧藏」。
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-supplements">
            <SectionHeading
              id="my-supplements"
              index="05"
              title="我的补充"
              count={supplementRows.length}
            />
            {supplementRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {supplementRows.map((row) => {
                  const status = supplementStatus(row.status, row.reviewedAt);
                  return (
                    <li key={row.id} className="border-2 border-ink bg-card p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/item/${row.itemId}#supplements`}
                          className="text-sm font-bold text-brick hover:underline"
                        >
                          {row.itemTitle}
                        </Link>
                        <span
                          className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-ink">
                        {row.content}
                      </p>
                      <p className="mt-2 font-mono text-[10px] text-ink-muted">
                        {formatDate(row.createdAt)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyLine>还没有提交过补充。</EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-comments">
            <SectionHeading
              id="my-comments"
              index="06"
              title="我的评论"
              count={commentRows.length}
            />
            {commentRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {commentRows.map((row) => (
                  <li key={row.id} className="border-2 border-ink bg-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/item/${row.itemId}#comments`}
                        className="text-sm font-bold text-brick hover:underline"
                      >
                        {row.itemTitle}
                      </Link>
                      <span className="font-mono text-[10px] text-ink-muted">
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
              <EmptyLine>还没有发表过评论。</EmptyLine>
            )}
          </section>

          {user.role !== "admin" ? <DeleteAccountCard /> : null}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
