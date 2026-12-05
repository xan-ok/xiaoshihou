import Image from "next/image";
import { LocaleLink } from "@/components/locale-link";
import { getLocale } from "@/lib/i18n/server";
import type { PostListItem } from "@/lib/posts";
import { displayUsername } from "@/lib/user-display";
import type { Locale } from "@/lib/i18n/config";

const COPY = {
  "zh-cn": {
    textOnly: "TEXT ONLY / 纯文字",
    plaza: "广场",
    viewPost: "查看帖子：{title}",
    heat: "热度",
    deleted: "已注销用户",
    views: "看过 {count}",
    likes: "记得 {count}",
    favorites: "旧藏 {count}",
    comments: "回应 {count}",
  },
  "zh-tw": {
    textOnly: "TEXT ONLY / 純文字",
    plaza: "廣場",
    viewPost: "查看貼文：{title}",
    heat: "熱度",
    deleted: "已註銷使用者",
    views: "看過 {count}",
    likes: "記得 {count}",
    favorites: "舊藏 {count}",
    comments: "回應 {count}",
  },
  en: {
    textOnly: "TEXT ONLY",
    plaza: "Plaza",
    viewPost: "View post: {title}",
    heat: "Heat",
    deleted: "Deleted user",
    views: "Views {count}",
    likes: "Likes {count}",
    favorites: "Saved {count}",
    comments: "Replies {count}",
  },
} as const;

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function InitialAvatar({
  username,
  avatarUrl,
  fallback,
}: {
  username: string;
  avatarUrl: string | null;
  fallback: string;
}) {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-mustard font-serif text-[11px] font-black text-ink">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        username.trim().slice(0, 1).toUpperCase() || fallback
      )}
    </span>
  );
}

export async function PostCard({
  post,
  index,
}: {
  post: PostListItem;
  index: number;
}) {
  const locale = await getLocale();
  const copy = COPY[locale];

  return (
    <article className="group flex flex-col border-[2.5px] border-ink bg-card shadow-hard transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-lg">
      <LocaleLink
        href={`/plaza/${post.id}`}
        className="relative block aspect-[16/10] overflow-hidden border-b-[2.5px] border-ink bg-[linear-gradient(135deg,#f7ebdd,#e5d3b3)]"
        aria-label={format(copy.viewPost, { title: post.title })}
      >
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex flex-col justify-between p-5">
            <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
              {copy.textOnly}
            </span>
            <span
              aria-hidden="true"
              className="font-serif text-6xl font-black leading-none text-brick/25"
            >
              「
            </span>
            <span className="line-clamp-2 font-serif text-lg font-black leading-7 text-ink">
              {post.excerpt}
            </span>
          </span>
        )}
        <span className="absolute left-2.5 top-2.5 border-2 border-ink bg-brick px-2 py-1 text-[10px] font-bold tracking-wide text-paper">
          {copy.plaza}
        </span>
        <span className="absolute bottom-2.5 right-2.5 border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-black text-ink">
          {String(index + 1).padStart(2, "0")}
        </span>
      </LocaleLink>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <LocaleLink
            href={`/plaza/${post.id}`}
            className="font-serif text-lg font-black leading-snug text-ink transition-colors group-hover:text-brick"
          >
            {post.title}
          </LocaleLink>
          <span className="shrink-0 border-2 border-ink bg-mustard px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">
            {copy.heat} {post.hotScore.toFixed(1)}
          </span>
        </div>
        {post.coverImageUrl ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink-muted">
            {post.excerpt}
          </p>
        ) : null}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/30 pt-3">
            {post.author.deletedAt ? (
              <span className="flex min-h-11 items-center gap-2 text-xs font-bold text-ink-muted">
                <InitialAvatar
                  username={copy.deleted}
                  avatarUrl={null}
                  fallback="?"
                />
                {copy.deleted}
              </span>
            ) : (
              <LocaleLink
                href={`/u/${encodeURIComponent(post.author.username)}`}
                className="flex min-h-11 items-center gap-2 text-xs font-bold text-ink hover:text-brick"
              >
                <InitialAvatar
                  username={post.author.username}
                  avatarUrl={post.author.avatarUrl}
                  fallback="?"
                />
                {displayUsername(
                  post.author.username,
                  post.author.deletedAt,
                  locale,
                )}
              </LocaleLink>
            )}
            <time
              dateTime={post.createdAt.toISOString()}
              className="font-mono text-[10px] text-ink-muted"
            >
              {formatDate(post.createdAt, locale)}
            </time>
          </div>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] font-bold text-ink-muted">
            <span>{format(copy.views, { count: post.viewCount })}</span>
            <span>{format(copy.likes, { count: post.likeCount })}</span>
            <span>{format(copy.favorites, { count: post.favoriteCount })}</span>
            <span>{format(copy.comments, { count: post.commentCount })}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
