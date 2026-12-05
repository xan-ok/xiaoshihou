export type DecadeTag = {
  key: string;
  label: string;
  note: string;
  range: string;
};

const DECADE_TAGS: Record<number, { label: string; note: string }> = {
  1900: { label: "长河旧梦", note: "从很远的日子里走来" },
  1910: { label: "长街灯影", note: "在旧城灯火里长大" },
  1920: { label: "纸伞与汽笛", note: "听见一个时代的开场" },
  1930: { label: "烽火余温", note: "在动荡里学会珍惜" },
  1940: { label: "旧山河", note: "在旧时光里学会长大" },
  1950: { label: "晨光初照", note: "跟着新日子一起长大" },
  1960: { label: "纸页间的风", note: "课本翻过一页又一页" },
  1970: { label: "蝉鸣与蒲扇", note: "夏天很长，日子很慢" },
  1980: { label: "磁带A面", note: "把青春录进一盒磁带" },
  1990: { label: "录像厅外", note: "散场以后还不想回家" },
  2000: { label: "千禧放学路", note: "世界刚刚变得很快" },
  2010: { label: "像素童年", note: "在屏幕微光里长大" },
  2020: { label: "云端小孩", note: "记忆从云端开始" },
};

export function getDecadeTag(
  birthday: string | null | undefined,
): DecadeTag | null {
  if (!birthday) return null;
  const year = Number(birthday.slice(0, 4));
  if (!Number.isInteger(year) || year < 1900 || year > 2099) return null;

  const decade = Math.floor(year / 10) * 10;
  const tag = DECADE_TAGS[decade];
  if (!tag) return null;

  return {
    key: `${decade}s`,
    label: tag.label,
    note: tag.note,
    range: `${decade}–${decade + 9}`,
  };
}

export type LevelTone = "paper" | "mustard" | "moss" | "brick" | "navy";

export type UserLevel = {
  index: number;
  name: string;
  min: number;
  max: number | null;
  note: string;
  tone: LevelTone;
};

export const USER_LEVELS: UserLevel[] = [
  {
    index: 0,
    name: "门外的听故事人",
    min: 0,
    max: 0,
    note: "先听听旧时光的声音",
    tone: "paper",
  },
  {
    index: 1,
    name: "拾光见习生",
    min: 1,
    max: 2,
    note: "开始把记忆收进档案",
    tone: "mustard",
  },
  {
    index: 2,
    name: "旧物记录员",
    min: 3,
    max: 5,
    note: "旧物开始有了来处",
    tone: "moss",
  },
  {
    index: 3,
    name: "年代修补匠",
    min: 6,
    max: 9,
    note: "把散落的年代一点点拼好",
    tone: "brick",
  },
  {
    index: 4,
    name: "记忆编年者",
    min: 10,
    max: 19,
    note: "替一代人整理记忆",
    tone: "navy",
  },
  {
    index: 5,
    name: "时光策展人",
    min: 20,
    max: 34,
    note: "让旧时光重新被看见",
    tone: "mustard",
  },
  {
    index: 6,
    name: "旧日守门人",
    min: 35,
    max: null,
    note: "替所有人守着来时的路",
    tone: "brick",
  },
];

export const LEVEL_TONE_CLASS: Record<LevelTone, string> = {
  paper: "bg-paper-deep text-ink",
  mustard: "bg-mustard text-ink",
  moss: "bg-moss text-paper",
  brick: "bg-brick text-paper",
  navy: "bg-navy text-paper",
};

export const LEVEL_BAR_CLASS: Record<LevelTone, string> = {
  paper: "bg-ink-muted",
  mustard: "bg-mustard",
  moss: "bg-moss",
  brick: "bg-brick",
  navy: "bg-navy",
};

export function getLevel(approvedCount: number): UserLevel {
  const count = Math.max(0, Math.floor(approvedCount));
  return (
    USER_LEVELS.find(
      (level) => count >= level.min && (level.max === null || count <= level.max),
    ) ?? USER_LEVELS[USER_LEVELS.length - 1]
  );
}

export type LevelProgress = {
  level: UserLevel;
  count: number;
  target: number | null;
  remaining: number;
  percent: number;
  isMax: boolean;
  next: UserLevel | null;
};

export function getLevelProgress(approvedCount: number): LevelProgress {
  const count = Math.max(0, Math.floor(approvedCount));
  const level = getLevel(count);
  const next = USER_LEVELS[level.index + 1] ?? null;
  const spanStart = level.min;
  const target = next?.min ?? null;
  const percent =
    target === null
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            Math.round(((count - spanStart) / (target - spanStart)) * 100),
          ),
        );

  return {
    level,
    count,
    target,
    remaining: target === null ? 0 : Math.max(0, target - count),
    percent,
    isMax: target === null,
    next,
  };
}
