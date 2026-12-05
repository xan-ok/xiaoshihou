import type { Metadata } from "next";
import { and, desc, eq, ne } from "drizzle-orm";
import { markAllMessagesReadAction, markMessageReadAction } from "@/lib/me-actions";
import { ProfileEditor } from "@/components/profile-editor";
import { ItemCard } from "@/components/item-card";
import { DeleteAccountCard } from "@/components/delete-account-card";
import { BadgeList, LevelProgressCard } from "@/components/user-badges";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { comments, items, supplements } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { categoryChar, categoryLabel, type CategoryKey } from "@/lib/categories";
import { listFavoriteItems } from "@/lib/favorites";
import { getLocale } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";
import { countUnreadMessages, listUserMessages } from "@/lib/messages";
import { listFavoritePosts, listUserPosts } from "@/lib/posts";
import { getUserApprovedCount } from "@/lib/public-users";
import { publicImageUrl } from "@/lib/storage";
import { displayUsername } from "@/lib/user-display";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    metaTitle: "个人中心 · 小时候",
    metaDescription: "查看你的投稿、帖子、旧藏、补充与评论，并管理账号资料。",
    guestStamp: "MEMBERS ONLY",
    guestTitle: "先登录，再打开你的档案袋",
    guestBody: "个人中心里放着你的投稿、补充与评论。",
    guestAction: "去登录",
    badgeAria: "我的档案标签",
    badgeStamp: "ARCHIVE BADGES",
    badgeTitle: "我的档案标签",
    badgeNote:
      "年代标签只由出生年份生成，不展示具体生日；等级标签只统计审核通过的投稿。",
    viewPublic: "查看我的公开主页 →",
    count: "{count} 条",
    inboxTitle: "收件箱",
    inboxUnread: "未读 {unread} 封 · 共 {total} 封",
    markAllRead: "全部标为已读",
    readMarked: "已标记为已读。",
    allReadMarked: "全部站内信已标记为已读。",
    read: "已读",
    unread: "未读",
    broadcast: "全站广播",
    markRead: "标记已读",
    inboxEmpty: "收件箱还是空的。管理员发送的站内信会出现在这里。",
    submittedPending:
      "投稿已提交，管理员审核通过后才会公开。可以在下方「我的投稿」查看状态。",
    deleteErrorPrefix: "注销失败：",
    myItems: "我的投稿",
    myPosts: "我的帖子",
    myFavorites: "我的旧藏",
    postFavorites: "帖子旧藏",
    mySupplements: "我的补充",
    myComments: "我的评论",
    itemStatus: {
      draft: "草稿",
      pending: "待审核",
      published: "已发布",
      offline: "已下线",
    },
    postStatus: {
      visible: "已公开",
      hidden: "已隐藏",
      deleted: "已删除",
    },
    supplementApproved: "已通过",
    supplementPending: "待审核",
    supplementRejected: "已拒绝",
    itemsEmptyPrefix: "还没有投稿，去 ",
    itemsEmptyLink: "发布第一条",
    itemsEmptySuffix: "。",
    postsEmptyPrefix: "还没有在广场发过帖子，去 ",
    postsEmptyLink: "发一条往事",
    postsEmptySuffix: "。",
    favoritesEmptyPrefix: "还没有收进旧藏。去 ",
    favoritesEmptyLink: "首页翻翻",
    favoritesEmptySuffix: "，在详情页点「收进旧藏」。",
    postFavoritesEmptyPrefix: "还没有收进旧藏的帖子。去 ",
    postFavoritesEmptyLink: "怀旧广场",
    postFavoritesEmptySuffix: "逛逛，在帖子详情页点「收进旧藏」。",
    supplementsEmpty: "还没有提交过补充。",
    commentsEmpty: "还没有发表过评论。",
    postMeta: "广场 · {date} · 看过 {views} · 记得 {likes} · 回应 {comments}",
    favoritePostMeta:
      "发帖人 {name} · 收于 {date} · 记得 {likes} · 回应 {comments}",
    savedBadge: "已收进旧藏",
    commentHidden: "已隐藏",
    commentNormal: "正常",
    imageComment: "（图片评论）",
  },
  "zh-tw": {
    metaTitle: "個人中心 · 小時候",
    metaDescription: "查看你的投稿、貼文、舊藏、補充與留言，並管理帳號資料。",
    guestStamp: "MEMBERS ONLY",
    guestTitle: "先登入，再打開你的檔案袋",
    guestBody: "個人中心裡放著你的投稿、補充與留言。",
    guestAction: "去登入",
    badgeAria: "我的檔案標籤",
    badgeStamp: "ARCHIVE BADGES",
    badgeTitle: "我的檔案標籤",
    badgeNote:
      "年代標籤只由出生年份產生，不顯示具體生日；等級標籤只統計審核通過的投稿。",
    viewPublic: "查看我的公開主頁 →",
    count: "{count} 條",
    inboxTitle: "收件匣",
    inboxUnread: "未讀 {unread} 封 · 共 {total} 封",
    markAllRead: "全部標為已讀",
    readMarked: "已標記為已讀。",
    allReadMarked: "全部站內信已標記為已讀。",
    read: "已讀",
    unread: "未讀",
    broadcast: "全站廣播",
    markRead: "標記已讀",
    inboxEmpty: "收件匣還是空的。管理員傳送的站內信會出現在這裡。",
    submittedPending:
      "投稿已提交，管理員審核通過後才會公開。可以在下方「我的投稿」查看狀態。",
    deleteErrorPrefix: "註銷失敗：",
    myItems: "我的投稿",
    myPosts: "我的貼文",
    myFavorites: "我的舊藏",
    postFavorites: "貼文舊藏",
    mySupplements: "我的補充",
    myComments: "我的留言",
    itemStatus: {
      draft: "草稿",
      pending: "待審核",
      published: "已發佈",
      offline: "已下線",
    },
    postStatus: {
      visible: "已公開",
      hidden: "已隱藏",
      deleted: "已刪除",
    },
    supplementApproved: "已通過",
    supplementPending: "待審核",
    supplementRejected: "已拒絕",
    itemsEmptyPrefix: "還沒有投稿，去 ",
    itemsEmptyLink: "發佈第一條",
    itemsEmptySuffix: "。",
    postsEmptyPrefix: "還沒有在廣場發過貼文，去 ",
    postsEmptyLink: "發一則往事",
    postsEmptySuffix: "。",
    favoritesEmptyPrefix: "還沒有收進舊藏。去 ",
    favoritesEmptyLink: "首頁翻翻",
    favoritesEmptySuffix: "，在詳情頁點「收進舊藏」。",
    postFavoritesEmptyPrefix: "還沒有收進舊藏的貼文。去 ",
    postFavoritesEmptyLink: "懷舊廣場",
    postFavoritesEmptySuffix: "逛逛，在貼文詳情頁點「收進舊藏」。",
    supplementsEmpty: "還沒有提交過補充。",
    commentsEmpty: "還沒有發表過留言。",
    postMeta: "廣場 · {date} · 看過 {views} · 記得 {likes} · 回應 {comments}",
    favoritePostMeta:
      "發文者 {name} · 收於 {date} · 記得 {likes} · 回應 {comments}",
    savedBadge: "已收進舊藏",
    commentHidden: "已隱藏",
    commentNormal: "正常",
    imageComment: "（圖片留言）",
  },
  en: {
    metaTitle: "Profile · Childhood",
    metaDescription:
      "See your submissions, posts, saved items, supplements, and comments, and manage your account.",
    guestStamp: "MEMBERS ONLY",
    guestTitle: "Log in to open your archive",
    guestBody: "Your submissions, supplements, and comments live here.",
    guestAction: "Log in",
    badgeAria: "My archive badges",
    badgeStamp: "ARCHIVE BADGES",
    badgeTitle: "My archive badges",
    badgeNote:
      "Decade badges come only from your birth year, never the exact date; level badges count approved submissions only.",
    viewPublic: "View my public profile →",
    count: "{count} entries",
    inboxTitle: "Inbox",
    inboxUnread: "{unread} unread · {total} total",
    markAllRead: "Mark all as read",
    readMarked: "Marked as read.",
    allReadMarked: "All messages marked as read.",
    read: "Read",
    unread: "Unread",
    broadcast: "Broadcast",
    markRead: "Mark as read",
    inboxEmpty:
      "Your inbox is empty. Messages sent by admins will appear here.",
    submittedPending:
      "Submitted. It becomes public after an admin approves it. Check its status under “My submissions” below.",
    deleteErrorPrefix: "Deletion failed: ",
    myItems: "My submissions",
    myPosts: "My posts",
    myFavorites: "Saved objects",
    postFavorites: "Saved posts",
    mySupplements: "My supplements",
    myComments: "My comments",
    itemStatus: {
      draft: "Draft",
      pending: "Pending",
      published: "Published",
      offline: "Offline",
    },
    postStatus: {
      visible: "Public",
      hidden: "Hidden",
      deleted: "Deleted",
    },
    supplementApproved: "Approved",
    supplementPending: "Pending review",
    supplementRejected: "Rejected",
    itemsEmptyPrefix: "No submissions yet. ",
    itemsEmptyLink: "Publish your first",
    itemsEmptySuffix: ".",
    postsEmptyPrefix: "You have not posted in the plaza yet. ",
    postsEmptyLink: "Share a memory",
    postsEmptySuffix: ".",
    favoritesEmptyPrefix: "Nothing saved yet. Browse the ",
    favoritesEmptyLink: "home page",
    favoritesEmptySuffix: " and tap “Save” on a detail page.",
    postFavoritesEmptyPrefix: "No saved posts yet. Visit the ",
    postFavoritesEmptyLink: "Plaza",
    postFavoritesEmptySuffix: " and tap “Save” on a post.",
    supplementsEmpty: "No supplements submitted yet.",
    commentsEmpty: "No comments yet.",
    postMeta: "Plaza · {date} · {views} views · {likes} likes · {comments} replies",
    favoritePostMeta:
      "By {name} · saved {date} · {likes} likes · {comments} replies",
    savedBadge: "Saved",
    commentHidden: "Hidden",
    commentNormal: "Normal",
    imageComment: "(image comment)",
  },
} as const;

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
  }).format(date);
}

function itemStatusClass(status: string) {
  if (status === "published") return "bg-moss text-paper";
  if (status === "offline") return "bg-brick text-paper";
  if (status === "pending") return "bg-mustard text-ink";
  return "bg-paper-deep text-ink-muted";
}

function supplementStatus(
  status: string,
  reviewedAt: Date | null,
  copy: (typeof COPY)[Locale],
) {
  if (status === "visible") {
    return { label: copy.supplementApproved, className: "bg-moss text-paper" };
  }
  if (!reviewedAt) {
    return { label: copy.supplementPending, className: "bg-mustard text-ink" };
  }
  return {
    label: copy.supplementRejected,
    className: "bg-paper-deep text-ink-muted",
  };
}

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
  count: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
      <h2 id={id} className="flex items-baseline gap-2.5">
        <span className="font-mono text-xs font-black text-brick">{index}</span>
        <span className="font-serif text-2xl font-black text-ink">{title}</span>
      </h2>
      <span className="border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold">
        {count}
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

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = COPY[locale];
  return { title: copy.metaTitle, description: copy.metaDescription };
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
  const [user, search, locale] = await Promise.all([
    getSessionUser(),
    searchParams,
    getLocale(),
  ]);
  const copy = COPY[locale];
  const itemStatusLabels: Record<string, string> = copy.itemStatus;
  const postStatusLabels: Record<string, string> = copy.postStatus;

  if (!user) {
    return (
      <>
        <SiteHeader />
        <main id="main" className="flex-1">
          <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
            <div className="border-[2.5px] border-ink bg-card p-8 text-center shadow-hard-lg">
              <span className="stamp text-brick">{copy.guestStamp}</span>
              <h1 className="mt-4 font-serif text-3xl font-black text-ink">
                {copy.guestTitle}
              </h1>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {copy.guestBody}
              </p>
              <LocaleLink
                href={`/login?next=/${locale}/me`}
                className="btn btn-primary mt-6"
              >
                {copy.guestAction}
              </LocaleLink>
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
            aria-label={copy.badgeAria}
            className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
          >
            <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-6">
              <span className="stamp text-ink-muted">{copy.badgeStamp}</span>
              <h2 className="mt-2 font-serif text-2xl font-black text-ink">
                {copy.badgeTitle}
              </h2>
              <div className="mt-4">
                <BadgeList
                  birthday={user.birthday}
                  approvedCount={approvedCount}
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-ink-muted">
                {copy.badgeNote}
              </p>
              <LocaleLink
                href={`/u/${encodeURIComponent(user.username)}`}
                className="mt-4 inline-flex min-h-11 items-center border-b-2 border-ink text-sm font-bold text-ink hover:border-brick hover:text-brick"
              >
                {copy.viewPublic}
              </LocaleLink>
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
              title={copy.inboxTitle}
              count={format(copy.count, { count: inboxRows.length })}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted">
                {format(copy.inboxUnread, {
                  unread: unreadCount,
                  total: inboxRows.length,
                })}
              </p>
              {unreadCount > 0 ? (
                <form action={markAllMessagesReadAction}>
                  <button type="submit" className="btn btn-ghost">
                    {copy.markAllRead}
                  </button>
                </form>
              ) : null}
            </div>

            {search.inbox === "read" ? (
              <p role="status" className="notice notice-success mt-3">
                {copy.readMarked}
              </p>
            ) : null}
            {search.inbox === "allread" ? (
              <p role="status" className="notice notice-success mt-3">
                {copy.allReadMarked}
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
                          {message.readAt ? copy.read : copy.unread}
                        </span>
                        {message.isBroadcast ? (
                          <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                            {copy.broadcast}
                          </span>
                        ) : null}
                        <span className="font-mono text-[10px] text-ink-muted">
                          {formatDate(message.createdAt, locale)}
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
                            {copy.markRead}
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
              <EmptyLine>{copy.inboxEmpty}</EmptyLine>
            )}
          </section>

          {search.submitted === "pending" ? (
            <p role="status" className="notice notice-muted">
              {copy.submittedPending}
            </p>
          ) : null}

          {search.deleteError ? (
            <p role="alert" className="notice notice-danger">
              {copy.deleteErrorPrefix}
              {search.deleteError}
            </p>
          ) : null}

          <section aria-labelledby="my-items">
            <SectionHeading
              id="my-items"
              index="01"
              title={copy.myItems}
              count={format(copy.count, { count: itemRows.length })}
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
                          {categoryChar(item.category as CategoryKey, locale)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <LocaleLink
                        href={`/item/${item.id}`}
                        className="block truncate font-bold text-ink hover:text-brick"
                      >
                        {item.title}
                      </LocaleLink>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        {categoryLabel(item.category as CategoryKey, locale)} ·{" "}
                        {formatDate(item.createdAt, locale)}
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
                {copy.itemsEmptyPrefix}
                <LocaleLink
                  href="/submit"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  {copy.itemsEmptyLink}
                </LocaleLink>
                {copy.itemsEmptySuffix}
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-posts">
            <SectionHeading
              id="my-posts"
              index="02"
              title={copy.myPosts}
              count={format(copy.count, { count: postRows.length })}
            />
            {postRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {postRows.map((post) => (
                  <li key={post.id} className="ledger-row">
                    <div className="min-w-0 flex-1">
                      {post.status === "visible" ? (
                        <LocaleLink
                          href={`/plaza/${post.id}`}
                          className="block truncate font-bold text-ink hover:text-brick"
                        >
                          {post.title}
                        </LocaleLink>
                      ) : (
                        <span className="block truncate font-bold text-ink-muted">
                          {post.title}
                        </span>
                      )}
                      <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        {format(copy.postMeta, {
                          date: formatDate(post.createdAt, locale),
                          views: post.viewCount,
                          likes: post.likeCount,
                          comments: post.commentCount,
                        })}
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
                {copy.postsEmptyPrefix}
                <LocaleLink
                  href="/plaza/new"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  {copy.postsEmptyLink}
                </LocaleLink>
                {copy.postsEmptySuffix}
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-favorites">
            <SectionHeading
              id="my-favorites"
              index="03"
              title={copy.myFavorites}
              count={format(copy.count, { count: favoriteRows.length })}
            />
            {favoriteRows.length > 0 ? (
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteRows.map((item, index) => (
                  <ItemCard key={item.id} item={item} index={index} />
                ))}
              </div>
            ) : (
              <EmptyLine>
                {copy.favoritesEmptyPrefix}
                <LocaleLink
                  href="/"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  {copy.favoritesEmptyLink}
                </LocaleLink>
                {copy.favoritesEmptySuffix}
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-post-favorites">
            <SectionHeading
              id="my-post-favorites"
              index="04"
              title={copy.postFavorites}
              count={format(copy.count, { count: favoritePostRows.length })}
            />
            {favoritePostRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {favoritePostRows.map((post) => (
                  <li key={post.id} className="ledger-row">
                    <div className="min-w-0 flex-1">
                      <LocaleLink
                        href={`/plaza/${post.id}`}
                        className="block truncate font-bold text-ink hover:text-brick"
                      >
                        {post.title}
                      </LocaleLink>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        {format(copy.favoritePostMeta, {
                          name: displayUsername(post.username, post.deletedAt, locale),
                          date: formatDate(post.favoritedAt, locale),
                          likes: post.likeCount,
                          comments: post.commentCount,
                        })}
                      </p>
                    </div>
                    <span className="shrink-0 border-2 border-ink bg-mustard px-2 py-0.5 text-[10px] font-bold text-ink">
                      {copy.savedBadge}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyLine>
                {copy.postFavoritesEmptyPrefix}
                <LocaleLink
                  href="/plaza"
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  {copy.postFavoritesEmptyLink}
                </LocaleLink>
                {copy.postFavoritesEmptySuffix}
              </EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-supplements">
            <SectionHeading
              id="my-supplements"
              index="05"
              title={copy.mySupplements}
              count={format(copy.count, { count: supplementRows.length })}
            />
            {supplementRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {supplementRows.map((row) => {
                  const status = supplementStatus(
                    row.status,
                    row.reviewedAt,
                    copy,
                  );
                  return (
                    <li key={row.id} className="border-2 border-ink bg-card p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <LocaleLink
                          href={`/item/${row.itemId}#supplements`}
                          className="text-sm font-bold text-brick hover:underline"
                        >
                          {row.itemTitle}
                        </LocaleLink>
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
                        {formatDate(row.createdAt, locale)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyLine>{copy.supplementsEmpty}</EmptyLine>
            )}
          </section>

          <section aria-labelledby="my-comments">
            <SectionHeading
              id="my-comments"
              index="06"
              title={copy.myComments}
              count={format(copy.count, { count: commentRows.length })}
            />
            {commentRows.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {commentRows.map((row) => (
                  <li key={row.id} className="border-2 border-ink bg-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <LocaleLink
                        href={`/item/${row.itemId}#comments`}
                        className="text-sm font-bold text-brick hover:underline"
                      >
                        {row.itemTitle}
                      </LocaleLink>
                      <span className="font-mono text-[10px] text-ink-muted">
                        {row.status === "hidden"
                          ? copy.commentHidden
                          : copy.commentNormal}{" "}
                        · {formatDate(row.createdAt, locale)}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-ink">
                      {row.content || copy.imageComment}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyLine>{copy.commentsEmpty}</EmptyLine>
            )}
          </section>

          {user.role !== "admin" ? <DeleteAccountCard /> : null}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
