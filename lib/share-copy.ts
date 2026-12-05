import type { CategoryKey } from "./categories";
import type { Locale } from "./i18n/config";

export type ShareEra = "early" | "80s" | "90s" | "00s";

/**
 * 分享卡片的一句话文案。按「分类 × 年代 × 语言」分组，每种组合 3 条，
 * 由条目 id 做稳定哈希轮换。全部人工撰写，未使用机器翻译。
 */
export const SHARE_LINES: Record<
  Locale,
  Record<CategoryKey, Record<ShareEra, readonly string[]>>
> = {
  "zh-cn": {
    used: {
      early: [
        "家里那件舍不得扔的旧物，替我们记住了日子。",
        "东西旧了，用它的习惯还留在手上。",
        "一件家什用了几十年，也把一家人的日子串了起来。",
      ],
      "80s": [
        "它不贵重，却被一家人认认真真用了很多年。",
        "那时候买东西先想能不能用久，样子倒是其次。",
        "柜子最里头那件，拿出来还是熟悉的重量。",
      ],
      "90s": [
        "后来换了新的，可手一摸到它，还是从前的手感。",
        "它陪我们搬过家，也陪我们长大。",
        "坏了修，修了再用，那时候的东西舍不得丢。",
      ],
      "00s": [
        "那个年代的东西，坏过一次，也还是舍不得扔。",
        "它安静地待在角落，一看见就想起整间屋子。",
        "用到最后，舍不得的不是东西，是那段日子。",
      ],
    },
    play: {
      early: [
        "当年的玩法很简单，笑声却一点也不少。",
        "一根绳、一块石头，就能玩到天黑。",
        "没有说明书，规则都是孩子们自己定的。",
      ],
      "80s": [
        "放学后的那半小时，全在这件玩具里。",
        "谁先拿到它，谁就是院里最神气的人。",
        "玩到饭凉了，才听见家里喊名字。",
      ],
      "90s": [
        "一喊名字，院里的小孩就都出来了。",
        "攒了很久的零花钱，最后都换成了它。",
        "它被玩旧了，也被记住了。",
      ],
      "00s": [
        "那时候没有攻略，快乐全靠自己摸索。",
        "一群孩子围着一台机器，能消磨一整个下午。",
        "后来很少再玩，可一上手就全想起来了。",
      ],
    },
    eat: {
      early: [
        "一角两角的零嘴，能甜上一整个下午。",
        "那点甜味不多，却记了很多年。",
        "舍不得一口吃完，要留到最后。",
      ],
      "80s": [
        "校门口的小卖部，装着我们最早的馋。",
        "攥着几毛钱，在柜台前能挑上半天。",
        "吃完还要舔舔手指，才算没浪费。",
      ],
      "90s": [
        "吃完还要把包装纸抚平，夹进本子里。",
        "同桌分你一半，是那时候最实在的交情。",
        "味道其实很普通，想念的是买它的那条路。",
      ],
      "00s": [
        "味道没变，是我们长大了。",
        "再买一次，吃的是从前放学的那几分钟。",
        "小时候觉得贵，现在才知道贵的是那时候。",
      ],
    },
    watch: {
      early: [
        "那时候的屏幕不大，故事却记了很多年。",
        "一台电视，能坐满一屋子人。",
        "信号不好也要转着天线看完。",
      ],
      "80s": [
        "一集播完，第二天全班都在学那句台词。",
        "片头曲一响，饭碗都顾不上端。",
        "守在电视机前的那半小时，是一天里最盼的。",
      ],
      "90s": [
        "主题曲一响，谁都不许换台。",
        "借来的磁带听了一遍又一遍，歌词抄满整本。",
        "结尾的字幕滚完，还舍不得换台。",
      ],
      "00s": [
        "重看一遍，才发现怀念的是守着电视的自己。",
        "那时候追剧要等，等来的才格外好看。",
        "旋律一响，整个夏天就回来了。",
      ],
    },
  },
  "zh-tw": {
    used: {
      early: [
        "家裡那件捨不得丟的舊物，替我們記住了日子。",
        "東西舊了，用它的習慣還留在手上。",
        "一件家什用了幾十年，也把一家人的日子串了起來。",
      ],
      "80s": [
        "它不貴重，卻被一家人認認真真用了很多年。",
        "那時候買東西先想能不能用久，樣子倒是其次。",
        "櫃子最裡頭那件，拿出來還是熟悉的重量。",
      ],
      "90s": [
        "後來換了新的，可手一摸到它，還是從前的手感。",
        "它陪我們搬過家，也陪我們長大。",
        "壞了修，修了再用，那時候的東西捨不得丟。",
      ],
      "00s": [
        "那個年代的東西，壞過一次，也還是捨不得扔。",
        "它安靜地待在角落，一看見就想起整間屋子。",
        "用到最後，捨不得的不是東西，是那段日子。",
      ],
    },
    play: {
      early: [
        "當年的玩法很簡單，笑聲卻一點也不少。",
        "一根繩、一塊石頭，就能玩到天黑。",
        "沒有說明書，規則都是孩子們自己定的。",
      ],
      "80s": [
        "放學後的那半小時，全在這件玩具裡。",
        "誰先拿到它，誰就是院子裡最神氣的人。",
        "玩到飯涼了，才聽見家裡喊名字。",
      ],
      "90s": [
        "一喊名字，院子裡的小孩就都出來了。",
        "攢了很久的零用錢，最後都換成了它。",
        "它被玩舊了，也被記住了。",
      ],
      "00s": [
        "那時候沒有攻略，快樂全靠自己摸索。",
        "一群孩子圍著一台機器，能消磨一整個下午。",
        "後來很少再玩，可一上手就全想起來了。",
      ],
    },
    eat: {
      early: [
        "一角兩角的零嘴，能甜上一整個下午。",
        "那點甜味不多，卻記了很多年。",
        "捨不得一口吃完，要留到最後。",
      ],
      "80s": [
        "校門口的小賣部，裝著我們最早的饞。",
        "攥著幾毛錢，在櫃檯前能挑上半天。",
        "吃完還要舔舔手指，才算沒浪費。",
      ],
      "90s": [
        "吃完還要把包裝紙撫平，夾進本子裡。",
        "同桌分你一半，是那時候最實在的交情。",
        "味道其實很普通，想念的是買它的那條路。",
      ],
      "00s": [
        "味道沒變，是我們長大了。",
        "再買一次，吃的是從前放學的那幾分鐘。",
        "小時候覺得貴，現在才知道貴的是那時候。",
      ],
    },
    watch: {
      early: [
        "那時候的螢幕不大，故事卻記了很多年。",
        "一台電視，能坐滿一屋子人。",
        "訊號不好也要轉著天線看完。",
      ],
      "80s": [
        "一集播完，第二天全班都在學那句台詞。",
        "片頭曲一響，飯碗都顧不上端。",
        "守在電視機前的那半小時，是一天裡最盼的。",
      ],
      "90s": [
        "主題曲一響，誰都不許換台。",
        "借來的錄音帶聽了一遍又一遍，歌詞抄滿整本。",
        "結尾的字幕滾完，還捨不得換台。",
      ],
      "00s": [
        "重看一遍，才發現懷念的是守著電視的自己。",
        "那時候追劇要等，等來的才格外好看。",
        "旋律一響，整個夏天就回來了。",
      ],
    },
  },
  en: {
    used: {
      early: [
        "Some things were kept long past their use-by date, and that's how a home remembers.",
        "It was never valuable. It was simply used, every single day.",
        "A household object can hold a whole family's ordinary years.",
      ],
      "80s": [
        "Nobody bought it for the look of it. It was bought to last.",
        "Decades later, it still has the weight your hand remembers.",
        "It sat in the back of the cupboard, waiting to be needed again.",
      ],
      "90s": [
        "We replaced it eventually. My hand never quite forgot it.",
        "It moved house with us, and grew up with us.",
        "Back then, broken things were fixed, not tossed.",
      ],
      "00s": [
        "Even after it broke, nobody had the heart to throw it away.",
        "One glance at it and the whole room comes back.",
        "In the end, what we kept was never the object.",
      ],
    },
    play: {
      early: [
        "The rules were simple. The laughter was not.",
        "A rope, a stone, and enough daylight—that was the whole afternoon.",
        "No instructions. The kids wrote the rules themselves.",
      ],
      "80s": [
        "Those half-hours after school lived inside this toy.",
        "Whoever got it first ruled the courtyard.",
        "We played until dinner went cold and someone shouted our name.",
      ],
      "90s": [
        "One shout, and every kid in the courtyard appeared.",
        "Weeks of pocket money, traded for one afternoon of glory.",
        "It got worn out. It never got forgotten.",
      ],
      "00s": [
        "No walkthroughs back then. We figured out the fun ourselves.",
        "A crowd of kids around one machine could kill an entire afternoon.",
        "I barely play it now, but my hands still remember.",
      ],
    },
    eat: {
      early: [
        "A few pennies of sweets could sweeten an entire afternoon.",
        "Not much sugar. A great many years of remembering.",
        "I saved the last bite as long as I could.",
      ],
      "80s": [
        "The corner shop by the school gate held our first cravings.",
        "A handful of coins, and forever to choose.",
        "You licked your fingers clean so none of it was wasted.",
      ],
      "90s": [
        "We flattened the wrapper and pressed it into a notebook.",
        "Sharing half with your deskmate was the realest friendship.",
        "The taste was ordinary. The walk to buy it wasn't.",
      ],
      "00s": [
        "The flavour never changed. We did.",
        "Buy it again and you're tasting the walk home from school.",
        "It felt expensive then. It's the time that was precious.",
      ],
    },
    watch: {
      early: [
        "The screen was small. The stories stayed for decades.",
        "One television could fill a room with people.",
        "We turned the antenna until the picture came clear.",
      ],
      "80s": [
        "By the next morning, the whole class was quoting the episode.",
        "The theme song started and nobody touched their dinner.",
        "Those half-hours in front of the TV were the best part of the day.",
      ],
      "90s": [
        "The opening bars came on and nobody dared change the channel.",
        "A borrowed tape, played until the lyrics filled a notebook.",
        "The credits rolled and we still didn't switch off.",
      ],
      "00s": [
        "Watching it again, I miss the kid who waited by the TV.",
        "We had to wait for the next episode. That's what made it good.",
        "The first few notes and the whole summer comes back.",
      ],
    },
  },
} as const;

export function shareEra(yearStart: number): ShareEra {
  if (yearStart < 1980) return "early";
  if (yearStart < 1990) return "80s";
  if (yearStart < 2000) return "90s";
  return "00s";
}

/** 年代标签：中文「1980 年代」，英文「1980s」。 */
export function sharePeriodLabel(yearStart: number, locale: Locale): string {
  const decade = Math.max(1900, Math.floor(yearStart / 10) * 10);
  return locale === "en" ? `${decade}s` : `${decade} 年代`;
}

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * 用条目 id 做稳定轮换：同一条目每次打开卡片文案一致，
 * 不同条目在「分类 × 年代」相同的情况下也会尽量落到不同文案。
 */
export function pickShareLine(
  locale: Locale,
  category: CategoryKey,
  yearStart: number,
  seed: string,
): string {
  const lines = SHARE_LINES[locale][category][shareEra(yearStart)];
  return lines[hashString(`${seed}:${category}:${yearStart}`) % lines.length];
}
