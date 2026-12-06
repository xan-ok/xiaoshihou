import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { LocaleLink } from "@/components/locale-link";
import { FavoriteButton } from "@/components/favorite-button";
import { FollowButton } from "@/components/follow-button";
import { ItemMedia } from "@/components/item-media";
import { ItemShareCard } from "@/components/item-share-card";
import { RatingStars } from "@/components/rating-stars";
import { ReportForm } from "@/components/report-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { UserChip } from "@/components/user-badges";
import { getSessionUser } from "@/lib/auth/session";
import {
  categoryChar,
  categoryLabel,
  CATEGORY_MAP,
} from "@/lib/categories";
import { listComments } from "@/lib/comments";
import { getLocale } from "@/lib/i18n/server";
import { regionLabel } from "@/lib/regions";
import { isItemFavorited } from "@/lib/favorites";
import { isFollowing } from "@/lib/follows";
import { getItemDetail, incrementItemView } from "@/lib/items";
import { getApprovedCounts } from "@/lib/public-users";
import { getItemRatingSummary, getUserRating } from "@/lib/ratings";
import { displayUsername } from "@/lib/user-display";
import type { Locale } from "@/lib/i18n/config";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const COPY = {
  "zh-cn": {
    metaTitle: "{title} · 小时候",
    metaFallback: "小时候怀旧条目",
    breadcrumb: "面包屑",
    home: "首页",
    reportOk: "举报已提交，管理员会尽快处理。",
    previewOffline: "未上架预览",
    previewPending: "当前为管理员预览，待审核通过后才会公开。",
    aka: "又名：",
    aliasJoin: "、",
    contributor: "投稿人 / CONTRIBUTOR",
    favoriteHint: "收进旧藏 · 随时回看",
    pendingHint: "待审核条目通过后开放收藏与评分。",
    introTitle: "主介绍",
    locked: "LOCKED / 稳定内容",
    introNote: "主介绍由条目创建者或管理员维护，保持稳定。",
    noIntro: "这个条目还没有主介绍。",
    originalNote: "",
    supplementsTitle: "补充时间线",
    supplementsCount: "{count} 条已公开",
    supplementsNote:
      "网友补充按时间记录在这里，只能追加，不能覆盖主介绍；通过审核后公开。",
    supplementPending: "补充已提交，管理员审核通过后会公开展示。",
    supplementField: "补充这段记忆",
    supplementPlaceholder: "可以补充使用经历、别称、年代细节……",
    supplementImages: "图片（可选，最多 6 张，jpg/png/webp，单张 ≤5MB）",
    submitAs: "以 {name} 的身份提交，最多 1000 字，审核通过后公开。",
    submitSupplement: "提交补充",
    login: "登录",
    supplementLoginSuffix: " 后可以补充这段记忆。",
    supplementImageAria: "查看补充图片 {index}",
    supplementImageAlt: "补充图片 {index}",
    noSupplements: "还没有网友补充。第一个留下记忆的人，可以是你。",
    commentsTitle: "讨论区 · 大家的回忆",
    commentsCount: "{count} 条评论",
    commentsNote: "一级评论，按时间倒序；不做楼中楼、点赞或 @。",
    commentDeleted: "评论已删除。",
    commentField: "说点什么",
    commentPlaceholder: "可以写文字，也可以只发图片……",
    commentImages: "图片（可选，最多 9 张，jpg/png/webp，单张 ≤5MB）",
    publishAs: "以 {name} 的身份发布。",
    publishComment: "发表评论",
    commentLoginSuffix: " 后可以发表评论。",
    delete: "删除",
    commentImageAria: "查看评论图片 {index}",
    commentImageAlt: "评论图片 {index}",
    noComments: "还没有评论，来留下第一条记忆吧。",
    commentPagination: "评论分页",
    previous: "← 上一页",
    next: "下一页 →",
    pageOf: "第 {page} / {total} 页",
    footerNote:
      "补充需管理员审核通过后公开；评论作者可以删除自己的评论。登录后可举报帖子、评论、补充与用户。",
  },
  "zh-tw": {
    metaTitle: "{title} · 小時候",
    metaFallback: "小時候懷舊條目",
    breadcrumb: "麵包屑",
    home: "首頁",
    reportOk: "檢舉已送出，管理員會盡快處理。",
    previewOffline: "未上架預覽",
    previewPending: "目前為管理員預覽，待審核通過後才會公開。",
    aka: "又名：",
    aliasJoin: "、",
    contributor: "投稿人 / CONTRIBUTOR",
    favoriteHint: "收進舊藏 · 隨時回看",
    pendingHint: "待審核條目通過後開放收藏與評分。",
    introTitle: "主介紹",
    locked: "LOCKED / 穩定內容",
    introNote: "主介紹由條目建立者或管理員維護，保持穩定。",
    noIntro: "這個條目還沒有主介紹。",
    originalNote: "正文為中文原文。",
    supplementsTitle: "補充時間軸",
    supplementsCount: "{count} 條已公開",
    supplementsNote:
      "網友補充依時間記錄在這裡，只能追加，不能覆蓋主介紹；通過審核後公開。",
    supplementPending: "補充已送出，管理員審核通過後會公開展示。",
    supplementField: "補充這段記憶",
    supplementPlaceholder: "可以補充使用經歷、別稱、年代細節……",
    supplementImages: "圖片（可選，最多 6 張，jpg/png/webp，單張 ≤5MB）",
    submitAs: "以 {name} 的身分提交，最多 1000 字，審核通過後公開。",
    submitSupplement: "提交補充",
    login: "登入",
    supplementLoginSuffix: " 後可以補充這段記憶。",
    supplementImageAria: "查看補充圖片 {index}",
    supplementImageAlt: "補充圖片 {index}",
    noSupplements: "還沒有網友補充。第一個留下記憶的人，可以是你。",
    commentsTitle: "討論區 · 大家的回憶",
    commentsCount: "{count} 條評論",
    commentsNote: "一級評論，依時間倒序；不做樓中樓、按讚或 @。",
    commentDeleted: "評論已刪除。",
    commentField: "說點什麼",
    commentPlaceholder: "可以寫文字，也可以只發圖片……",
    commentImages: "圖片（可選，最多 9 張，jpg/png/webp，單張 ≤5MB）",
    publishAs: "以 {name} 的身分發布。",
    publishComment: "發表評論",
    commentLoginSuffix: " 後可以發表評論。",
    delete: "刪除",
    commentImageAria: "查看評論圖片 {index}",
    commentImageAlt: "評論圖片 {index}",
    noComments: "還沒有評論，來留下第一條記憶吧。",
    commentPagination: "評論分頁",
    previous: "← 上一頁",
    next: "下一頁 →",
    pageOf: "第 {page} / {total} 頁",
    footerNote:
      "補充需管理員審核通過後公開；評論作者可以刪除自己的評論。登入後可檢舉貼文、評論、補充與使用者。",
  },
  en: {
    metaTitle: "{title} · Childhood",
    metaFallback: "A Childhood nostalgia entry",
    breadcrumb: "Breadcrumb",
    home: "Home",
    reportOk: "Report submitted. Admins will review it soon.",
    previewOffline: "Unpublished preview",
    previewPending: "Admin preview only; it will be public after approval.",
    aka: "Also known as: ",
    aliasJoin: ", ",
    contributor: "CONTRIBUTOR",
    favoriteHint: "Save to your collection · Revisit anytime",
    pendingHint: "Favorites and ratings open after approval.",
    introTitle: "Main introduction",
    locked: "LOCKED / STABLE CONTENT",
    introNote:
      "The main introduction is maintained by the creator or an admin and stays stable.",
    noIntro: "This entry has no main introduction yet.",
    originalNote: "The body text is in the original Chinese.",
    supplementsTitle: "Supplement timeline",
    supplementsCount: "{count} public",
    supplementsNote:
      "Community supplements are recorded here by time. They can only be appended and never overwrite the main introduction; they go public after review.",
    supplementPending:
      "Supplement submitted. It will be public after admin review.",
    supplementField: "Add to this memory",
    supplementPlaceholder:
      "Add how it was used, other names, decade details…",
    supplementImages: "Images (optional, up to 6, jpg/png/webp, ≤5MB each)",
    submitAs: "Submitting as {name}. Up to 1000 characters; public after review.",
    submitSupplement: "Submit supplement",
    login: "Log in",
    supplementLoginSuffix: " to add to this memory.",
    supplementImageAria: "View supplement image {index}",
    supplementImageAlt: "Supplement image {index}",
    noSupplements:
      "No community supplements yet. The first memory can be yours.",
    commentsTitle: "Discussion · Shared memories",
    commentsCount: "{count} comments",
    commentsNote:
      "Top-level comments in reverse chronological order. No nested threads, likes, or @ mentions.",
    commentDeleted: "Comment deleted.",
    commentField: "Say something",
    commentPlaceholder: "Write text, or just post an image…",
    commentImages: "Images (optional, up to 9, jpg/png/webp, ≤5MB each)",
    publishAs: "Publishing as {name}.",
    publishComment: "Post comment",
    commentLoginSuffix: " to post a comment.",
    delete: "Delete",
    commentImageAria: "View comment image {index}",
    commentImageAlt: "Comment image {index}",
    noComments: "No comments yet. Leave the first memory.",
    commentPagination: "Comment pagination",
    previous: "← Previous",
    next: "Next →",
    pageOf: "Page {page} / {total}",
    footerNote:
      "Supplements become public after admin review; authors can delete their own comments. Log in to report posts, comments, supplements, and users.",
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

type ItemPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return {};

  const locale = await getLocale();
  const copy = COPY[locale];
  const item = await getItemDetail(id, locale);
  if (!item) return {};

  const user = await getSessionUser();
  if (item.status !== "published" && user?.role !== "admin") return {};
  if (item.submitterBanned && user?.role !== "admin") return {};

  return {
    title: format(copy.metaTitle, { title: item.title }),
    description:
      item.summary ??
      item.content.replace(/\s+/g, " ").slice(0, 120) ??
      copy.metaFallback,
  };
}

export default async function ItemPage({
  params,
  searchParams,
}: ItemPageProps) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  await connection();
  const locale = await getLocale();
  const copy = COPY[locale];
  const search = await searchParams;
  const pageParam = Array.isArray(search.commentPage)
    ? search.commentPage[0]
    : search.commentPage;
  const requestPage = Number(pageParam);
  const commentPage =
    Number.isFinite(requestPage) && requestPage > 0
      ? Math.floor(requestPage)
      : 1;

  const [item, user, commentData] = await Promise.all([
    getItemDetail(id, locale),
    getSessionUser(),
    listComments(id, commentPage),
  ]);
  if (!item) notFound();
  if (item.mergedIntoId)
    permanentRedirect(`/${locale}/item/${item.mergedIntoId}`);
  if (item.status !== "published" && user?.role !== "admin") notFound();
  if (item.submitterBanned && user?.role !== "admin") notFound();

  if (item.status === "published" && user?.role !== "admin") {
    await incrementItemView(item.id);
  }

  const contributorIds = [
    item.submitter?.id,
    ...item.supplements.map((supplement) => supplement.userId),
  ].filter((value): value is string => Boolean(value));

  const [ratingSummary, userRating, favorited, following, approvedCounts] =
    await Promise.all([
      getItemRatingSummary(item.id),
      user ? getUserRating(item.id, user.id) : Promise.resolve(null),
      user ? isItemFavorited(item.id, user.id) : Promise.resolve(false),
      user ? isFollowing(user.id, "item", item.id) : Promise.resolve(false),
      getApprovedCounts(contributorIds),
    ]);

  const error = Array.isArray(search.error) ? search.error[0] : search.error;
  const commentError = Array.isArray(search.commentError)
    ? search.commentError[0]
    : search.commentError;
  const supplementNotice = Array.isArray(search.supplementNotice)
    ? search.supplementNotice[0]
    : search.supplementNotice;
  const commentNotice = Array.isArray(search.commentNotice)
    ? search.commentNotice[0]
    : search.commentNotice;
  const reportNotice = Array.isArray(search.report)
    ? search.report[0]
    : search.report;
  const reportError = Array.isArray(search.reportError)
    ? search.reportError[0]
    : search.reportError;

  const category = CATEGORY_MAP[item.category];
  const yearLabel =
    item.yearStart === item.yearEnd
      ? `${item.yearStart}`
      : `${item.yearStart}–${item.yearEnd}`;
  const showOriginalNote = locale !== "zh-cn" && item.hasTranslations;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <nav
            aria-label={copy.breadcrumb}
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <LocaleLink
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {copy.home}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <LocaleLink
              href={`/category/${item.category}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {categoryLabel(item.category, locale)}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{item.title}</span>
          </nav>

          {reportNotice === "ok" ? (
            <p role="status" className="notice notice-success mt-4">
              {copy.reportOk}
            </p>
          ) : null}
          {reportError ? (
            <p role="alert" className="notice notice-danger mt-4">
              {reportError}
            </p>
          ) : null}

          <article className="mt-4">
            <ItemMedia
              title={item.title}
              categoryChar={categoryChar(item.category, locale)}
              coverUrl={item.coverImageUrl}
              coverIsAiGenerated={item.coverIsAiGenerated}
              images={item.images}
              yearLabel={yearLabel}
            >
              <header className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <LocaleLink
                    href={`/category/${item.category}`}
                    className={`inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold ${category.tone}`}
                  >
                    {categoryLabel(item.category, locale)}
                  </LocaleLink>
                  <LocaleLink
                    href={`/search?region=${item.region}`}
                    className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 text-xs font-bold text-ink-muted transition-colors hover:bg-mustard hover:text-ink"
                  >
                    {regionLabel(item.region, locale)}
                  </LocaleLink>
                  <span className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 font-mono text-xs font-bold text-ink-muted">
                    {yearLabel}
                  </span>
                  {item.status !== "published" ? (
                    <span className="inline-flex min-h-11 items-center border-2 border-brick bg-brick px-3 text-xs font-bold text-paper">
                      {copy.previewOffline}
                    </span>
                  ) : null}
                </div>
                {item.status === "pending" ? (
                  <p className="mt-2 font-mono text-[10px] font-bold tracking-[0.08em] text-brick">
                    {copy.previewPending}
                  </p>
                ) : null}

                <h1 className="mt-4 font-serif text-4xl font-black leading-[1.08] text-ink sm:text-5xl">
                  {item.title}
                </h1>

                {item.summary ? (
                  <p className="mt-4 text-base leading-7 text-ink-muted">
                    {item.summary}
                  </p>
                ) : null}

                {item.aliases.length > 0 ? (
                  <p className="mt-4 border-l-[3px] border-mustard pl-3 text-sm leading-6 text-ink-muted">
                    <span className="font-bold text-ink">{copy.aka}</span>
                    {item.aliases.join(copy.aliasJoin)}
                  </p>
                ) : null}

                {item.tags.length > 0 ? (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li key={tag}>
                        <LocaleLink
                          href={`/search?q=${encodeURIComponent(tag)}`}
                          className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 text-xs font-bold text-ink-muted transition-colors hover:bg-mustard hover:text-ink"
                        >
                          #{tag}
                        </LocaleLink>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {item.submitter ? (
                  <div className="mt-5 border-y-2 border-dashed border-ink/30 py-3">
                    <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                      {copy.contributor}
                    </p>
                    <div className="mt-2">
                      <UserChip
                        username={item.submitter.username}
                        avatarUrl={item.submitter.avatarUrl}
                        birthday={item.submitter.birthday}
                        approvedCount={
                          approvedCounts.get(item.submitter.id) ?? 0
                        }
                        deleted={Boolean(item.submitter.deletedAt)}
                      />
                    </div>
                  </div>
                ) : null}

                {item.status === "published" ? (
                  <>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <FavoriteButton
                        itemId={item.id}
                        initialFavorited={favorited}
                        isLoggedIn={Boolean(user)}
                        loginHref={`/login?next=/item/${item.id}`}
                      />
                      <FollowButton
                        targetType="item"
                        targetKey={item.id}
                        initialFollowing={following}
                        isLoggedIn={Boolean(user)}
                        loginHref={`/login?next=${encodeURIComponent(
                          `/${locale}/item/${item.id}`,
                        )}`}
                      />
                      <ItemShareCard
                        itemId={item.id}
                        title={item.title}
                        category={item.category}
                        region={item.region}
                        yearStart={item.yearStart}
                        yearEnd={item.yearEnd}
                        coverUrl={item.coverImageUrl}
                        coverIsAiGenerated={item.coverIsAiGenerated}
                      />
                      <span className="font-mono text-[10px] tracking-[0.1em] text-ink-muted">
                        {copy.favoriteHint}
                      </span>
                    </div>

                    <RatingStars
                      itemId={item.id}
                      initialAverage={ratingSummary.average}
                      initialCount={ratingSummary.count}
                      initialUserScore={userRating}
                      isLoggedIn={Boolean(user)}
                      loginHref={`/login?next=/item/${item.id}`}
                    />
                    {user && user.id !== item.submitter?.id ? (
                      <ReportForm
                        targetType="item"
                        targetId={item.id}
                        next={`/item/${item.id}`}
                        className="mt-5"
                      />
                    ) : null}
                  </>
                ) : (
                  <p className="notice notice-muted mt-5">
                    {copy.pendingHint}
                  </p>
                )}
              </header>
            </ItemMedia>

            <section aria-labelledby="intro-title" className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
                <h2
                  id="intro-title"
                  className="font-serif text-2xl font-black text-ink sm:text-3xl"
                >
                  {copy.introTitle}
                </h2>
                <span className="stamp text-ink-muted">{copy.locked}</span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">{copy.introNote}</p>
              {showOriginalNote ? (
                <p className="mt-2 border-l-[3px] border-mustard pl-3 font-mono text-[10px] font-bold tracking-[0.08em] text-ink-muted">
                  {copy.originalNote}
                </p>
              ) : null}
              <div className="mt-4 border-[2.5px] border-ink bg-card p-5 text-base leading-8 text-ink shadow-hard-sm sm:p-7">
                <div className="mb-4 h-1.5 w-16 bg-mustard" aria-hidden="true" />
                <div className="whitespace-pre-line">
                  {item.content || copy.noIntro}
                </div>
              </div>
            </section>

            <section
              id="supplements"
              aria-labelledby="supplements-title"
              className="mt-12 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
                <h2
                  id="supplements-title"
                  className="font-serif text-2xl font-black text-ink sm:text-3xl"
                >
                  {copy.supplementsTitle}
                </h2>
                <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                  {format(copy.supplementsCount, {
                    count: item.supplements.length,
                  })}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">{copy.supplementsNote}</p>

              {error ? (
                <p role="alert" className="notice notice-danger mt-4">
                  {error}
                </p>
              ) : null}

              {supplementNotice === "pending" ? (
                <p role="status" className="notice notice-success mt-4">
                  {copy.supplementPending}
                </p>
              ) : null}

              {user ? (
                <form
                  action={`/api/v1/items/${item.id}/supplements`}
                  method="post"
                  encType="multipart/form-data"
                  className="mt-4 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-5"
                >
                  <label className="block">
                    <span className="field-label">{copy.supplementField}</span>
                    <textarea
                      name="content"
                      required
                      rows={3}
                      maxLength={1000}
                      placeholder={copy.supplementPlaceholder}
                      className="field leading-7"
                    />
                  </label>
                  <label className="mt-3 block">
                    <span className="field-label">{copy.supplementImages}</span>
                    <input
                      name="images"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="field-file"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-ink-muted">
                      {format(copy.submitAs, { name: user.username })}
                    </span>
                    <button type="submit" className="btn btn-primary">
                      {copy.submitSupplement}
                    </button>
                  </div>
                </form>
              ) : (
                <p className="notice notice-muted mt-4">
                  <LocaleLink
                    href={`/login?next=/item/${item.id}`}
                    className="font-bold text-brick underline decoration-2 underline-offset-4"
                  >
                    {copy.login}
                  </LocaleLink>
                  {copy.supplementLoginSuffix}
                </p>
              )}

              {item.supplements.length > 0 ? (
                <ol className="mt-6 space-y-4 border-l-[3px] border-ink pl-5">
                  {item.supplements.map((supplement) => (
                    <li key={supplement.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[27px] top-4 h-3.5 w-3.5 border-2 border-ink bg-mustard"
                      />
                      <div className="border-2 border-ink bg-card p-4 shadow-hard-sm">
                        <p className="whitespace-pre-line text-sm leading-6 text-ink">
                          {supplement.content}
                        </p>
                        {supplement.images.length > 0 ? (
                          <ul className="mt-3 grid grid-cols-3 gap-2">
                            {supplement.images.map((image, index) => (
                              <li
                                key={image.id}
                                className="relative aspect-square overflow-hidden border-2 border-ink"
                              >
                                <a
                                  href={image.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={format(copy.supplementImageAria, {
                                    index: index + 1,
                                  })}
                                  className="block h-full w-full"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={image.url}
                                    alt={format(copy.supplementImageAlt, {
                                      index: index + 1,
                                    })}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                </a>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <div className="mt-3 flex flex-wrap items-end justify-between gap-2 border-t border-ink/20 pt-3">
                          <UserChip
                            username={supplement.username}
                            avatarUrl={supplement.avatarUrl}
                            birthday={supplement.birthday}
                            approvedCount={
                              approvedCounts.get(supplement.userId) ?? 0
                            }
                            compact
                            deleted={Boolean(supplement.deletedAt)}
                          />
                          <time
                            dateTime={supplement.createdAt.toISOString()}
                            className="font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted"
                          >
                            {formatDate(supplement.createdAt, locale)}
                          </time>
                        </div>
                      </div>
                      {user && user.id !== supplement.userId ? (
                        <ReportForm
                          targetType="supplement"
                          targetId={supplement.id}
                          next={`/item/${item.id}`}
                          anchor="supplements"
                          className="mt-2"
                        />
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                  {copy.noSupplements}
                </p>
              )}
            </section>

            <section
              id="comments"
              aria-labelledby="comments-title"
              className="mt-12 scroll-mt-24"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
                <h2
                  id="comments-title"
                  className="font-serif text-2xl font-black text-ink sm:text-3xl"
                >
                  {copy.commentsTitle}
                </h2>
                <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
                  {format(copy.commentsCount, { count: commentData.total })}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">{copy.commentsNote}</p>

              {commentError ? (
                <p role="alert" className="notice notice-danger mt-4">
                  {commentError}
                </p>
              ) : null}

              {commentNotice === "deleted" ? (
                <p role="status" className="notice notice-success mt-4">
                  {copy.commentDeleted}
                </p>
              ) : null}

              {user ? (
                <form
                  action={`/api/v1/items/${item.id}/comments`}
                  method="post"
                  encType="multipart/form-data"
                  className="mt-4 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-5"
                >
                  <label className="block">
                    <span className="field-label">{copy.commentField}</span>
                    <textarea
                      name="content"
                      rows={3}
                      maxLength={2000}
                      placeholder={copy.commentPlaceholder}
                      className="field leading-7"
                    />
                  </label>
                  <label className="mt-3 block">
                    <span className="field-label">{copy.commentImages}</span>
                    <input
                      name="images"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="field-file"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-ink-muted">
                      {format(copy.publishAs, { name: user.username })}
                    </span>
                    <button type="submit" className="btn btn-primary">
                      {copy.publishComment}
                    </button>
                  </div>
                </form>
              ) : (
                <p className="notice notice-muted mt-4">
                  <LocaleLink
                    href={`/login?next=/item/${item.id}`}
                    className="font-bold text-brick underline decoration-2 underline-offset-4"
                  >
                    {copy.login}
                  </LocaleLink>
                  {copy.commentLoginSuffix}
                </p>
              )}

              {commentData.comments.length > 0 ? (
                <ol className="mt-6 space-y-4">
                  {commentData.comments.map((comment, index) => (
                    <li
                      key={comment.id}
                      className="border-2 border-ink bg-card p-4 shadow-hard-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-2">
                        <span className="flex items-center gap-2 text-sm">
                          <span
                            className="flex h-7 w-7 items-center justify-center border-2 border-ink bg-mustard font-mono text-[10px] font-black text-ink"
                            aria-hidden="true"
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-bold text-ink">
                            {displayUsername(
                              comment.username,
                              comment.deletedAt,
                              locale,
                            )}
                          </span>
                        </span>
                        <span className="flex items-center gap-3 font-mono text-[10px] text-ink-muted">
                          <time dateTime={comment.createdAt.toISOString()}>
                            {formatDate(comment.createdAt, locale)}
                          </time>
                          {user && user.id === comment.userId ? (
                            <form
                              action={`/api/v1/comments/${comment.id}/delete`}
                              method="post"
                            >
                              <button
                                type="submit"
                                className="inline-flex min-h-11 items-center border-b border-transparent px-1 text-[11px] font-bold text-ink-muted transition-colors hover:border-brick hover:text-brick"
                              >
                                {copy.delete}
                              </button>
                            </form>
                          ) : null}
                        </span>
                      </div>
                      {comment.content ? (
                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink">
                          {comment.content}
                        </p>
                      ) : null}
                      {comment.images.length > 0 ? (
                        <ul
                          className={`mt-3 grid gap-2 ${
                            comment.images.length === 1
                              ? "max-w-xs grid-cols-1"
                              : "grid-cols-3"
                          }`}
                        >
                          {comment.images.map((image, imageIndex) => (
                            <li
                              key={image.id}
                              className="relative aspect-square overflow-hidden border-2 border-ink"
                            >
                              <a
                                href={image.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={format(copy.commentImageAria, {
                                  index: imageIndex + 1,
                                })}
                                className="block h-full w-full"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={image.url}
                                  alt={format(copy.commentImageAlt, {
                                    index: imageIndex + 1,
                                  })}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {user && user.id !== comment.userId ? (
                        <ReportForm
                          targetType="item_comment"
                          targetId={comment.id}
                          next={`/item/${item.id}?commentPage=${commentData.page}`}
                          anchor="comments"
                          className="mt-3"
                        />
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                  {copy.noComments}
                </p>
              )}

              {commentData.totalPages > 1 ? (
                <nav
                  aria-label={copy.commentPagination}
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4 text-sm"
                >
                  {commentData.page > 1 ? (
                    <LocaleLink
                      href={`/item/${item.id}?commentPage=${
                        commentData.page - 1
                      }#comments`}
                      className="btn btn-ghost"
                    >
                      {copy.previous}
                    </LocaleLink>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="btn btn-ghost cursor-not-allowed opacity-40"
                    >
                      {copy.previous}
                    </span>
                  )}
                  <span className="font-mono text-[11px] font-bold text-ink-muted">
                    {format(copy.pageOf, {
                      page: commentData.page,
                      total: commentData.totalPages,
                    })}
                  </span>
                  {commentData.page < commentData.totalPages ? (
                    <LocaleLink
                      href={`/item/${item.id}?commentPage=${
                        commentData.page + 1
                      }#comments`}
                      className="btn btn-ink"
                    >
                      {copy.next}
                    </LocaleLink>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="btn btn-ghost cursor-not-allowed opacity-40"
                    >
                      {copy.next}
                    </span>
                  )}
                </nav>
              ) : null}
            </section>

            <p className="mt-10 border-2 border-dashed border-ink/40 bg-card/60 p-4 text-xs leading-6 text-ink-muted">
              {copy.footerNote}
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
