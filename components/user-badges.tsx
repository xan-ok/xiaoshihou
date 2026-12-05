import Link from "next/link";
import {
  getDecadeTag,
  getLevel,
  getLevelProgress,
  LEVEL_BAR_CLASS,
  LEVEL_TONE_CLASS,
  USER_LEVELS,
} from "@/lib/user-badges";
import type { DecadeTag } from "@/lib/user-badges";

function InitialAvatar({
  username,
  avatarUrl,
  sizeClass,
}: {
  username: string;
  avatarUrl: string | null;
  sizeClass: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-mustard font-serif font-black text-ink ${sizeClass}`}
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={`${username} 的头像`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        username.trim().slice(0, 1).toUpperCase() || "小"
      )}
    </span>
  );
}

export function BadgeList({
  birthday,
  decadeTag,
  approvedCount,
  compact = false,
}: {
  birthday?: string | null;
  decadeTag?: DecadeTag | null;
  approvedCount: number;
  compact?: boolean;
}) {
  const decade = decadeTag ?? getDecadeTag(birthday);
  const level = getLevel(approvedCount);

  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {decade ? (
        <span
          title={`${decade.range} · ${decade.note}`}
          className={`inline-flex items-center border-2 border-ink bg-mustard font-bold text-ink shadow-hard-sm ${
            compact
              ? "min-h-8 px-2 text-[10px]"
              : "min-h-9 px-2.5 text-[11px]"
          }`}
        >
          年代 · {decade.label}
        </span>
      ) : null}
      <span
        title={level.note}
        className={`inline-flex items-center border-2 border-ink font-bold shadow-hard-sm ${
          LEVEL_TONE_CLASS[level.tone]
        } ${compact ? "min-h-8 px-2 text-[10px]" : "min-h-9 px-2.5 text-[11px]"}`}
      >
        等级 · {level.name}
      </span>
    </span>
  );
}

export function UserChip({
  username,
  avatarUrl,
  birthday,
  approvedCount,
  compact = false,
  deleted = false,
}: {
  username: string;
  avatarUrl: string | null;
  birthday: string | null;
  approvedCount: number;
  compact?: boolean;
  deleted?: boolean;
}) {
  if (deleted) {
    return (
      <div className="flex min-h-11 items-center gap-2.5 text-ink-muted">
        <InitialAvatar
          username="已"
          avatarUrl={null}
          sizeClass={compact ? "h-9 w-9 text-sm" : "h-11 w-11 text-base"}
        />
        <span
          className={`font-bold ${compact ? "text-sm" : "text-base"}`}
        >
          已注销用户
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Link
        href={`/u/${encodeURIComponent(username)}`}
        className="group flex min-h-11 items-center gap-2.5"
        aria-label={`查看 ${username} 的公开主页`}
      >
        <InitialAvatar
          username={username}
          avatarUrl={avatarUrl}
          sizeClass={compact ? "h-9 w-9 text-sm" : "h-11 w-11 text-base"}
        />
        <span
          className={`font-bold text-ink underline decoration-2 decoration-transparent underline-offset-4 transition-colors group-hover:text-brick group-hover:decoration-brick ${
            compact ? "text-sm" : "text-base"
          }`}
        >
          {username}
        </span>
      </Link>
      <BadgeList
        birthday={birthday}
        approvedCount={approvedCount}
        compact={compact}
      />
    </div>
  );
}

export function LevelProgressCard({
  approvedCount,
}: {
  approvedCount: number;
}) {
  const progress = getLevelProgress(approvedCount);

  return (
    <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="stamp text-ink-muted">LEVEL / 过审投稿</span>
          <p className="mt-2 font-serif text-2xl font-black text-ink sm:text-3xl">
            {progress.level.name}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{progress.level.note}</p>
        </div>
        <span
          className={`border-2 border-ink px-3 py-1 font-mono text-xs font-black shadow-hard-sm ${
            LEVEL_TONE_CLASS[progress.level.tone]
          }`}
        >
          {progress.count} 件过审
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between gap-3 font-mono text-[10px] font-bold tracking-[0.08em] text-ink-muted">
          <span>
            {progress.isMax
              ? "已经抵达最高等级"
              : `再收录 ${progress.remaining} 件，升为「${progress.next?.name}」`}
          </span>
          <span className="tabular-nums">
            {progress.isMax
              ? `${progress.count}+`
              : `${progress.count} / ${progress.target}`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="过审投稿等级进度"
          aria-valuemin={0}
          aria-valuemax={progress.target ?? progress.count}
          aria-valuenow={progress.count}
          className="mt-2 h-4 overflow-hidden border-2 border-ink bg-paper-deep"
        >
          <div
            className={`h-full border-r-2 border-ink transition-[width] duration-500 ${LEVEL_BAR_CLASS[progress.level.tone]}`}
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs leading-5 text-ink-muted">
          仅统计审核通过、未合并的投稿；下线条目仍计入已获等级。
        </p>
      </div>

      <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-4">
        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
          等级阶梯 / LEVEL LADDER
        </p>
        <ul className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {USER_LEVELS.map((level) => {
            const current = level.index === progress.level.index;
            return (
              <li
                key={level.name}
                aria-current={current ? "true" : undefined}
                className={`border-2 border-ink px-2 py-1.5 text-[10px] font-bold leading-4 ${
                  current
                    ? LEVEL_TONE_CLASS[level.tone]
                    : "bg-paper/60 text-ink-muted"
                }`}
              >
                <span className="block">{level.name}</span>
                <span className="font-mono font-normal">
                  {level.max === null
                    ? `${level.min}+ 件`
                    : level.min === level.max
                      ? `${level.min} 件`
                      : `${level.min}–${level.max} 件`}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
