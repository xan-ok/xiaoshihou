import { LocaleLink } from "@/components/locale-link";
import { getLocale } from "@/lib/i18n/server";
import {
  getDecadeTag,
  getLevel,
  getLevelProgress,
  LEVEL_BAR_CLASS,
  LEVEL_TONE_CLASS,
  levelName,
  levelNote,
  USER_LEVELS,
} from "@/lib/user-badges";
import type { DecadeTag } from "@/lib/user-badges";

const COPY = {
  "zh-cn": {
    avatar: "的头像",
    fallback: "小",
    deleted: "已注销用户",
    viewProfile: "查看 {name} 的公开主页",
    decade: "年代",
    level: "等级",
    levelStamp: "LEVEL / 过审投稿",
    approved: "{count} 件过审",
    max: "已经抵达最高等级",
    next: "再收录 {count} 件，升为「{name}」",
    note: "仅统计审核通过、未合并的投稿；下线条目仍计入已获等级。",
    ladder: "等级阶梯 / LEVEL LADDER",
    items: "{range} 件",
  },
  "zh-tw": {
    avatar: "的頭像",
    fallback: "小",
    deleted: "已註銷使用者",
    viewProfile: "查看 {name} 的公開主頁",
    decade: "年代",
    level: "等級",
    levelStamp: "LEVEL / 過審投稿",
    approved: "{count} 件過審",
    max: "已經抵達最高等級",
    next: "再收錄 {count} 件，升為「{name}」",
    note: "僅統計審核通過、未合併的投稿；下線條目仍計入已獲等級。",
    ladder: "等級階梯 / LEVEL LADDER",
    items: "{range} 件",
  },
  en: {
    avatar: "'s avatar",
    fallback: "?",
    deleted: "Deleted user",
    viewProfile: "View {name}'s public profile",
    decade: "Decade",
    level: "Level",
    levelStamp: "LEVEL / APPROVED",
    approved: "{count} approved",
    max: "You have reached the highest level",
    next: "{count} more to become “{name}”",
    note: "Only approved, unmerged submissions count. Offline entries still count toward your level.",
    ladder: "LEVEL LADDER",
    items: "{range} items",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

async function InitialAvatar({
  username,
  avatarUrl,
  sizeClass,
}: {
  username: string;
  avatarUrl: string | null;
  sizeClass: string;
}) {
  const locale = await getLocale();
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-mustard font-serif font-black text-ink ${sizeClass}`}
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={`${username}${COPY[locale].avatar}`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        username.trim().slice(0, 1).toUpperCase() || COPY[locale].fallback
      )}
    </span>
  );
}

export async function BadgeList({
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
  const locale = await getLocale();
  const copy = COPY[locale];
  const decade = decadeTag ?? getDecadeTag(birthday, locale);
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
          {copy.decade} · {decade.label}
        </span>
      ) : null}
      <span
        title={levelNote(level, locale)}
        className={`inline-flex items-center border-2 border-ink font-bold shadow-hard-sm ${
          LEVEL_TONE_CLASS[level.tone]
        } ${compact ? "min-h-8 px-2 text-[10px]" : "min-h-9 px-2.5 text-[11px]"}`}
      >
        {copy.level} · {levelName(level, locale)}
      </span>
    </span>
  );
}

export async function UserChip({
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
  const locale = await getLocale();
  const copy = COPY[locale];

  if (deleted) {
    return (
      <div className="flex min-h-11 items-center gap-2.5 text-ink-muted">
        <InitialAvatar
          username={copy.fallback}
          avatarUrl={null}
          sizeClass={compact ? "h-9 w-9 text-sm" : "h-11 w-11 text-base"}
        />
        <span
          className={`font-bold ${compact ? "text-sm" : "text-base"}`}
        >
          {copy.deleted}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <LocaleLink
        href={`/u/${encodeURIComponent(username)}`}
        className="group flex min-h-11 items-center gap-2.5"
        aria-label={format(copy.viewProfile, { name: username })}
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
      </LocaleLink>
      <BadgeList
        birthday={birthday}
        approvedCount={approvedCount}
        compact={compact}
      />
    </div>
  );
}

export async function LevelProgressCard({
  approvedCount,
}: {
  approvedCount: number;
}) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const progress = getLevelProgress(approvedCount);

  return (
    <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="stamp text-ink-muted">{copy.levelStamp}</span>
          <p className="mt-2 font-serif text-2xl font-black text-ink sm:text-3xl">
            {levelName(progress.level, locale)}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {levelNote(progress.level, locale)}
          </p>
        </div>
        <span
          className={`border-2 border-ink px-3 py-1 font-mono text-xs font-black shadow-hard-sm ${
            LEVEL_TONE_CLASS[progress.level.tone]
          }`}
        >
          {format(copy.approved, { count: progress.count })}
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between gap-3 font-mono text-[10px] font-bold tracking-[0.08em] text-ink-muted">
          <span>
            {progress.isMax
              ? copy.max
              : format(copy.next, {
                  count: progress.remaining,
                  name: progress.next ? levelName(progress.next, locale) : "",
                })}
          </span>
          <span className="tabular-nums">
            {progress.isMax
              ? `${progress.count}+`
              : `${progress.count} / ${progress.target}`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={copy.levelStamp}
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
        <p className="mt-2 text-xs leading-5 text-ink-muted">{copy.note}</p>
      </div>

      <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-4">
        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
          {copy.ladder}
        </p>
        <ul className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {USER_LEVELS.map((level) => {
            const current = level.index === progress.level.index;
            const range =
              level.max === null
                ? `${level.min}+`
                : level.min === level.max
                  ? `${level.min}`
                  : `${level.min}–${level.max}`;
            return (
              <li
                key={level.index}
                aria-current={current ? "true" : undefined}
                className={`border-2 border-ink px-2 py-1.5 text-[10px] font-bold leading-4 ${
                  current
                    ? LEVEL_TONE_CLASS[level.tone]
                    : "bg-paper/60 text-ink-muted"
                }`}
              >
                <span className="block">{levelName(level, locale)}</span>
                <span className="font-mono font-normal">
                  {format(copy.items, { range })}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
