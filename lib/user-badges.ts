import type { Locale, LocalizedCopy } from "./i18n/config";

export type DecadeTag = {
  key: string;
  label: string;
  note: string;
  range: string;
};

const DECADE_TAGS: Record<number, LocalizedCopy<{ label: string; note: string }>> = {
  1900: {
    "zh-cn": { label: "长河旧梦", note: "从很远的日子里走来" },
    "zh-tw": { label: "長河舊夢", note: "從很遠的日子裡走來" },
    en: { label: "Dreams of the Long River", note: "From a time far away" },
  },
  1910: {
    "zh-cn": { label: "长街灯影", note: "在旧城灯火里长大" },
    "zh-tw": { label: "長街燈影", note: "在舊城燈火裡長大" },
    en: { label: "Lights on the Long Street", note: "Raised among old-town lights" },
  },
  1920: {
    "zh-cn": { label: "纸伞与汽笛", note: "听见一个时代的开场" },
    "zh-tw": { label: "紙傘與汽笛", note: "聽見一個時代的開場" },
    en: { label: "Paper Umbrellas and Whistles", note: "The opening of an era" },
  },
  1930: {
    "zh-cn": { label: "烽火余温", note: "在动荡里学会珍惜" },
    "zh-tw": { label: "烽火餘溫", note: "在動盪裡學會珍惜" },
    en: { label: "Afterglow of Flames", note: "Learning to cherish in turmoil" },
  },
  1940: {
    "zh-cn": { label: "旧山河", note: "在旧时光里学会长大" },
    "zh-tw": { label: "舊山河", note: "在舊時光裡學會長大" },
    en: { label: "Old Rivers and Mountains", note: "Growing up in old times" },
  },
  1950: {
    "zh-cn": { label: "晨光初照", note: "跟着新日子一起长大" },
    "zh-tw": { label: "晨光初照", note: "跟著新日子一起長大" },
    en: { label: "First Light", note: "Growing with new days" },
  },
  1960: {
    "zh-cn": { label: "纸页间的风", note: "课本翻过一页又一页" },
    "zh-tw": { label: "紙頁間的風", note: "課本翻過一頁又一頁" },
    en: { label: "Wind Between Pages", note: "Turning page after page" },
  },
  1970: {
    "zh-cn": { label: "蝉鸣与蒲扇", note: "夏天很长，日子很慢" },
    "zh-tw": { label: "蟬鳴與蒲扇", note: "夏天很長，日子很慢" },
    en: { label: "Cicadas and Palm Fans", note: "Long summers, slow days" },
  },
  1980: {
    "zh-cn": { label: "磁带A面", note: "把青春录进一盒磁带" },
    "zh-tw": { label: "磁帶A面", note: "把青春錄進一盒磁帶" },
    en: { label: "Cassette Side A", note: "Youth recorded on tape" },
  },
  1990: {
    "zh-cn": { label: "录像厅外", note: "散场以后还不想回家" },
    "zh-tw": { label: "錄影廳外", note: "散場以後還不想回家" },
    en: { label: "Outside the Video Hall", note: "Not ready to go home yet" },
  },
  2000: {
    "zh-cn": { label: "千禧放学路", note: "世界刚刚变得很快" },
    "zh-tw": { label: "千禧放學路", note: "世界剛剛變得很快" },
    en: { label: "Millennium Walk Home", note: "The world was speeding up" },
  },
  2010: {
    "zh-cn": { label: "像素童年", note: "在屏幕微光里长大" },
    "zh-tw": { label: "像素童年", note: "在螢幕微光裡長大" },
    en: { label: "Pixel Childhood", note: "Growing up in screen light" },
  },
  2020: {
    "zh-cn": { label: "云端小孩", note: "记忆从云端开始" },
    "zh-tw": { label: "雲端小孩", note: "記憶從雲端開始" },
    en: { label: "Cloud Child", note: "Memories begin in the cloud" },
  },
};

export function getDecadeTag(
  birthday: string | null | undefined,
  locale: Locale = "zh-cn",
): DecadeTag | null {
  if (!birthday) return null;
  const year = Number(birthday.slice(0, 4));
  if (!Number.isInteger(year) || year < 1900 || year > 2099) return null;

  const decade = Math.floor(year / 10) * 10;
  const tag = DECADE_TAGS[decade]?.[locale];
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
  name: LocalizedCopy<string>;
  min: number;
  max: number | null;
  note: LocalizedCopy<string>;
  tone: LevelTone;
};

export const USER_LEVELS: UserLevel[] = [
  {
    index: 0,
    name: {
      "zh-cn": "门外的听故事人",
      "zh-tw": "門外的聽故事人",
      en: "Listener at the Door",
    },
    min: 0,
    max: 0,
    note: {
      "zh-cn": "先听听旧时光的声音",
      "zh-tw": "先聽聽舊時光的聲音",
      en: "Start by listening to old times",
    },
    tone: "paper",
  },
  {
    index: 1,
    name: {
      "zh-cn": "拾光见习生",
      "zh-tw": "拾光見習生",
      en: "Light Gatherer",
    },
    min: 1,
    max: 2,
    note: {
      "zh-cn": "开始把记忆收进档案",
      "zh-tw": "開始把記憶收進檔案",
      en: "Begin filing memories away",
    },
    tone: "mustard",
  },
  {
    index: 2,
    name: {
      "zh-cn": "旧物记录员",
      "zh-tw": "舊物記錄員",
      en: "Object Recorder",
    },
    min: 3,
    max: 5,
    note: {
      "zh-cn": "旧物开始有了来处",
      "zh-tw": "舊物開始有了來處",
      en: "Objects begin to find their origins",
    },
    tone: "moss",
  },
  {
    index: 3,
    name: {
      "zh-cn": "年代修补匠",
      "zh-tw": "年代修補匠",
      en: "Decade Mender",
    },
    min: 6,
    max: 9,
    note: {
      "zh-cn": "把散落的年代一点点拼好",
      "zh-tw": "把散落的年代一點點拼好",
      en: "Piecing scattered decades together",
    },
    tone: "brick",
  },
  {
    index: 4,
    name: {
      "zh-cn": "记忆编年者",
      "zh-tw": "記憶編年者",
      en: "Memory Chronicler",
    },
    min: 10,
    max: 19,
    note: {
      "zh-cn": "替一代人整理记忆",
      "zh-tw": "替一代人整理記憶",
      en: "Organizing memories for a generation",
    },
    tone: "navy",
  },
  {
    index: 5,
    name: {
      "zh-cn": "时光策展人",
      "zh-tw": "時光策展人",
      en: "Time Curator",
    },
    min: 20,
    max: 34,
    note: {
      "zh-cn": "让旧时光重新被看见",
      "zh-tw": "讓舊時光重新被看見",
      en: "Bringing old times back into view",
    },
    tone: "mustard",
  },
  {
    index: 6,
    name: {
      "zh-cn": "旧日守门人",
      "zh-tw": "舊日守門人",
      en: "Keeper of Old Days",
    },
    min: 35,
    max: null,
    note: {
      "zh-cn": "替所有人守着来时的路",
      "zh-tw": "替所有人守著來時的路",
      en: "Guarding the road back for everyone",
    },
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

export function levelName(level: UserLevel, locale: Locale): string {
  return level.name[locale];
}

export function levelNote(level: UserLevel, locale: Locale): string {
  return level.note[locale];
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
