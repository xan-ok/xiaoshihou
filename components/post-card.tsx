import Image from "next/image";
import Link from "next/link";
import type { PostListItem } from "@/lib/posts";
import { displayUsername } from "@/lib/user-display";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function InitialAvatar({
  username,
  avatarUrl,
}: {
  username: string;
  avatarUrl: string | null;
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
        username.trim().slice(0, 1).toUpperCase() || "小"
      )}
    </span>
  );
}

export function PostCard({
  post,
  index,
}: {
  post: PostListItem;
  index: number;
}) {
  return (
    <article className="group flex flex-col border-[2.5px] border-ink bg-card shadow-hard transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-lg">
      <Link
        href={`/plaza/${post.id}`}
        className="relative block aspect-[16/10] overflow-hidden border-b-[2.5px] border-ink bg-[linear-gradient(135deg,#f7ebdd,#e5d3b3)]"
        aria-label={`查看帖子：${post.title}`}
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
              TEXT ONLY / 纯文字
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
          广场
        </span>
        <span className="absolute bottom-2.5 right-2.5 border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-black text-ink">
          {String(index + 1).padStart(2, "0")}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/plaza/${post.id}`}
            className="font-serif text-lg font-black leading-snug text-ink transition-colors group-hover:text-brick"
          >
            {post.title}
          </Link>
          <span className="shrink-0 border-2 border-ink bg-mustard px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">
            热度 {post.hotScore.toFixed(1)}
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
                <InitialAvatar username="已" avatarUrl={null} />
                已注销用户
              </span>
            ) : (
              <Link
                href={`/u/${encodeURIComponent(post.author.username)}`}
                className="flex min-h-11 items-center gap-2 text-xs font-bold text-ink hover:text-brick"
              >
                <InitialAvatar
                  username={post.author.username}
                  avatarUrl={post.author.avatarUrl}
                />
                {displayUsername(post.author.username, post.author.deletedAt)}
              </Link>
            )}
            <time
              dateTime={post.createdAt.toISOString()}
              className="font-mono text-[10px] text-ink-muted"
            >
              {formatDate(post.createdAt)}
            </time>
          </div>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] font-bold text-ink-muted">
            <span>看过 {post.viewCount}</span>
            <span>记得 {post.likeCount}</span>
            <span>旧藏 {post.favoriteCount}</span>
            <span>回应 {post.commentCount}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
