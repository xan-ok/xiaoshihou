// 基础敏感词拦截：只覆盖明确违法或高风险内容，命中即拒绝。
// 这是第一道静态过滤，不替代后台审核与人工处置。
const SENSITIVE_TERMS = [
  // 毒品
  "吸毒",
  "贩毒",
  "冰毒",
  "海洛因",
  "摇头丸",
  "可卡因",
  "k粉",
  "氯胺酮",
  "大麻烟",
  "抽大麻",
  // 武器与爆炸物
  "买枪",
  "卖枪",
  "枪支弹药",
  "自制枪",
  "炸药",
  "炸弹",
  "雷管",
  "恐怖袭击",
  // 色情与性交易
  "色情",
  "淫秽",
  "裸聊",
  "约炮",
  "援交",
  "卖淫",
  "嫖娼",
  "儿童色情",
  // 赌博与诈骗
  "赌博",
  "博彩",
  "赌场",
  "六合彩",
  "时时彩",
  "网络赌",
  "诈骗",
  "刷单",
  "洗钱",
  "非法集资",
  "高利贷",
  "套路贷",
  "传销",
  // 违法交易与管制物品
  "代开发票",
  "办假证",
  "假身份证",
  "假护照",
  "迷药",
  "迷魂药",
  "听话水",
  // 英文基础词
  "methamphetamine",
  "heroin",
  "cocaine",
  "childporn",
  "pornography",
];

export const SENSITIVE_CONTENT_MESSAGE =
  "内容包含不适宜发布的敏感词，请修改后再提交。";

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(
      /[\s·•._\-*()\[\]（）【】{}<>《》"'“”‘’、,，。!！?？:：;；/\\|]/g,
      "",
    );
}

export function findSensitiveTerm(value: string) {
  const normalized = normalize(value);
  if (!normalized) return null;
  return (
    SENSITIVE_TERMS.find((term) => normalized.includes(normalize(term))) ?? null
  );
}

export function hasSensitiveContent(
  ...values: Array<string | null | undefined>
) {
  return values.some(
    (value) => typeof value === "string" && findSensitiveTerm(value),
  );
}
