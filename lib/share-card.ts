import QRCode from "qrcode";
import type { CategoryKey } from "./categories";
import type { Locale } from "./i18n/config";

const WIDTH = 1080;
const HEIGHT = 1440;
const PAD = 64;

const COLORS = {
  paper: "#f3e9d6",
  paperDeep: "#e5d3b3",
  card: "#fffdf6",
  ink: "#19130c",
  muted: "#5f5140",
  brick: "#b02a1c",
  mustard: "#e0a01c",
  navy: "#17456f",
  moss: "#2f6b4f",
} as const;

const CATEGORY_COLORS: Record<CategoryKey, string> = {
  used: COLORS.brick,
  play: COLORS.navy,
  eat: COLORS.mustard,
  watch: COLORS.moss,
};

const BRAND: Record<Locale, { name: string; tagline: string; archive: string }> =
  {
    "zh-cn": {
      name: "小时候",
      tagline: "老物件与旧时光",
      archive: "怀旧档案 · 公益非盈利",
    },
    "zh-tw": {
      name: "小時候",
      tagline: "老物件與舊時光",
      archive: "懷舊檔案 · 公益非盈利",
    },
    en: {
      name: "Childhood",
      tagline: "Old objects, old times",
      archive: "Memory archive · Non-profit",
    },
  };

const QR_CAPTION: Record<Locale, string> = {
  "zh-cn": "扫码回到这一页",
  "zh-tw": "掃碼回到這一頁",
  en: "Scan to open this entry",
};

const COVER_LABEL: Record<Locale, string> = {
  "zh-cn": "主图 / COVER",
  "zh-tw": "主圖 / COVER",
  en: "COVER",
};

const AI_LABEL: Record<Locale, string> = {
  "zh-cn": "AI 生成示意图",
  "zh-tw": "AI 生成示意圖",
  en: "AI illustration",
};

const NO_COVER_LABEL: Record<Locale, string> = {
  "zh-cn": "暂无主图",
  "zh-tw": "暫無主圖",
  en: "NO COVER",
};

export type ShareCardInput = {
  id: string;
  title: string;
  category: CategoryKey;
  categoryLabel: string;
  categoryChar: string;
  regionLabel: string;
  periodLabel: string;
  yearLabel: string;
  coverUrl: string | null;
  coverIsAiGenerated: boolean;
  line: string;
  locale: Locale;
  url: string;
};

export type ShareCardAsset = {
  blob: Blob;
  fileName: string;
};

function fontSerif(size: number, weight = 900) {
  return `${weight} ${size}px "Songti SC", "STSong", "Noto Serif SC", "SimSun", "Times New Roman", serif`;
}

function fontSans(size: number, weight = 500) {
  return `${weight} ${size}px "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif`;
}

function fontMono(size: number, weight = 700) {
  return `${weight} ${size}px "SFMono-Regular", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace`;
}

/** 站点名在英文下比中文长，按印章内宽自动缩字号，避免压出边框。 */
function fitBrandSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
) {
  let size = startSize;
  while (size > minSize) {
    ctx.font = fontSerif(size);
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  return size;
}

function isCjk(char: string) {
  return /[\u2e80-\u9fff\u3000-\u303f\uff00-\uffef]/.test(char);
}

function tokenize(text: string) {
  const tokens: string[] = [];
  let word = "";

  for (const char of Array.from(text)) {
    if (/\s/.test(char)) {
      if (word) {
        tokens.push(word);
        word = "";
      }
      tokens.push(" ");
    } else if (isCjk(char)) {
      if (word) {
        tokens.push(word);
        word = "";
      }
      tokens.push(char);
    } else {
      word += char;
    }
  }

  if (word) tokens.push(word);
  return tokens;
}

function fitWithEllipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  if (ctx.measureText(text).width <= maxWidth) return text;

  const chars = Array.from(text);
  while (chars.length > 0) {
    chars.pop();
    const candidate = `${chars.join("").trimEnd()}…`;
    if (ctx.measureText(candidate).width <= maxWidth) return candidate;
  }
  return "…";
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
) {
  const tokens = tokenize(text.trim());
  const lines: string[] = [];
  let index = 0;

  while (index < tokens.length && lines.length < maxLines) {
    let line = "";

    while (index < tokens.length) {
      const candidate = line + tokens[index];
      if (line && ctx.measureText(candidate).width > maxWidth) break;
      line = candidate;
      index += 1;
    }

    if (!line) {
      line = tokens[index] ?? "";
      index += 1;
    }

    if (index >= tokens.length) {
      lines.push(line.trimEnd());
      return lines;
    }

    if (lines.length === maxLines - 1) {
      lines.push(fitWithEllipsis(ctx, `${line.trimEnd()}…`, maxWidth));
      return lines;
    }

    lines.push(line.trimEnd());
  }

  return lines;
}

function drawChip(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    fill: string;
    color: string;
    font: string;
    paddingX?: number;
    height?: number;
  },
) {  const paddingX = options.paddingX ?? 18;
  const height = options.height ?? 48;
  const width = ctx.measureText(text).width + paddingX * 2;

  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
  ctx.fillStyle = options.fill;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = options.color;
  ctx.font = options.font;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + paddingX, y + height / 2 + 1);

  return width;
}

function drawPaperTexture(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "rgba(25, 19, 12, 0.07)";
  for (let x = 14; x < WIDTH; x += 26) {
    for (let y = 14; y < HEIGHT; y += 26) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  input: ShareCardInput,
) {
  const x = PAD;
  const y = 196;
  const width = WIDTH - PAD * 2;
  const height = 590;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();

  if (image) {
    const scale = Math.max(
      width / image.naturalWidth,
      height / image.naturalHeight,
    );
    const drawWidth = image.naturalWidth * scale;
    const drawHeight = image.naturalHeight * scale;
    ctx.drawImage(
      image,
      x + (width - drawWidth) / 2,
      y + (height - drawHeight) / 2,
      drawWidth,
      drawHeight,
    );
  } else {
    const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
    gradient.addColorStop(0, "#f8efe2");
    gradient.addColorStop(1, COLORS.paperDeep);
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "rgba(176, 42, 28, 0.38)";
    ctx.font = fontSerif(260);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(input.categoryChar, x + width / 2, y + height / 2 + 12);
    ctx.fillStyle = COLORS.muted;
    ctx.font = fontMono(18);
    ctx.textBaseline = "alphabetic";
    ctx.fillText(NO_COVER_LABEL[input.locale], x + width / 2, y + height - 28);
  }
  ctx.restore();

  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 6;
  ctx.strokeRect(x, y, width, height);

  ctx.font = fontSans(26, 800);
  drawChip(
    ctx,
    input.categoryLabel,
    x + 24,
    y + 24,
    {
      fill: CATEGORY_COLORS[input.category],
      color: input.category === "eat" ? COLORS.ink : COLORS.paper,
      font: fontSans(26, 800),
      height: 50,
    },
  );

  ctx.font = fontMono(22);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = COLORS.ink;
  const periodWidth = ctx.measureText(input.periodLabel).width + 32;
  ctx.fillStyle = COLORS.card;
  ctx.fillRect(
    x + width - periodWidth - 24,
    y + height - 74,
    periodWidth,
    50,
  );
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(
    x + width - periodWidth - 24,
    y + height - 74,
    periodWidth,
    50,
  );
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(
    input.periodLabel,
    x + width - 24 - 16,
    y + height - 48,
  );

  ctx.font = fontMono(18);
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.ink;
  const coverWidth = ctx.measureText(COVER_LABEL[input.locale]).width + 28;
  ctx.fillStyle = "rgba(255, 253, 246, 0.94)";
  ctx.fillRect(x + 24, y + height - 70, coverWidth, 44);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 24, y + height - 70, coverWidth, 44);
  ctx.fillStyle = COLORS.ink;
  ctx.textBaseline = "middle";
  ctx.fillText(
    COVER_LABEL[input.locale],
    x + 24 + 14,
    y + height - 47,
  );

  if (input.coverIsAiGenerated) {
    ctx.font = fontMono(18);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const aiWidth = ctx.measureText(AI_LABEL[input.locale]).width + 28;
    const aiX = x + width - 24 - aiWidth;
    const aiY = y + 24;
    ctx.fillStyle = COLORS.mustard;
    ctx.fillRect(aiX, aiY, aiWidth, 44);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(aiX, aiY, aiWidth, 44);
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(AI_LABEL[input.locale], aiX + aiWidth - 14, aiY + 23);
  }
}

function drawTopBar(ctx: CanvasRenderingContext2D, input: ShareCardInput) {
  const brand = BRAND[input.locale];

  ctx.save();
  ctx.translate(PAD + 4, 80);
  ctx.rotate(-0.028);
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(-4, -4, 178, 82);
  ctx.fillStyle = COLORS.brick;
  ctx.fillRect(0, 0, 170, 74);
  ctx.fillStyle = COLORS.mustard;
  ctx.beginPath();
  ctx.arc(160, 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = COLORS.paper;
  ctx.font = fontSerif(fitBrandSize(ctx, brand.name, 136, 44, 22));
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(brand.name, 85, 39);
  ctx.restore();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.muted;
  ctx.font = fontMono(19);
  ctx.fillText("MEMORY ARCHIVE / EST. 1900—2005", PAD + 204, 106);
  ctx.fillStyle = COLORS.ink;
  ctx.font = fontSans(24, 700);
  ctx.fillText(brand.tagline, PAD + 204, 142);

  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.muted;
  ctx.font = fontMono(18);
  ctx.fillText("ITEM CARD", WIDTH - PAD, 100);
  ctx.fillStyle = COLORS.ink;
  ctx.font = fontMono(22);
  ctx.fillText(
    `NO. ${input.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`,
    WIDTH - PAD,
    138,
  );
}

function drawBody(ctx: CanvasRenderingContext2D, input: ShareCardInput) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = COLORS.ink;
  ctx.font = fontSerif(68);
  const titleLines = wrapText(ctx, input.title, WIDTH - PAD * 2, 2);
  titleLines.forEach((line, index) => {
    ctx.fillText(line, PAD, 858 + index * 80);
  });

  const titleBottom = 858 + (titleLines.length - 1) * 80;

  const copyTop = titleBottom + 56;
  ctx.font = fontSans(34, 500);
  const copyLines = wrapText(ctx, input.line, WIDTH - PAD * 2 - 40, 2);
  ctx.fillStyle = COLORS.mustard;
  ctx.fillRect(PAD, copyTop - 30, 9, (copyLines.length - 1) * 48 + 56);
  ctx.fillStyle = COLORS.ink;
  copyLines.forEach((line, index) => {
    ctx.fillText(line, PAD + 32, copyTop + index * 48);
  });

  const copyBottom = copyTop + (copyLines.length - 1) * 48;

  const metaLabelY = copyBottom + 58;
  const metaY = copyBottom + 98;
  ctx.fillStyle = COLORS.muted;
  ctx.font = fontMono(17);
  ctx.fillText("REGION · PERIOD", PAD, metaLabelY);
  ctx.fillStyle = COLORS.ink;
  ctx.font = fontSans(31, 800);
  ctx.fillText(
    fitWithEllipsis(
      ctx,
      `${input.regionLabel} · ${input.periodLabel}`,
      WIDTH - PAD * 2 - 220,
    ),
    PAD,
    metaY,
  );

  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.muted;
  ctx.font = fontMono(21);
  ctx.fillText(input.yearLabel, WIDTH - PAD, metaY);
  ctx.textAlign = "left";
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  qr: HTMLImageElement | null,
) {
  const brand = BRAND[input.locale];
  const dividerY = 1200;

  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(PAD, dividerY);
  ctx.lineTo(766, dividerY);
  ctx.stroke();

  const stampX = PAD;
  const stampY = 1230;
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(stampX - 3, stampY - 3, 150, 62);
  ctx.fillStyle = COLORS.brick;
  ctx.fillRect(stampX, stampY, 144, 56);
  ctx.fillStyle = COLORS.paper;
  ctx.font = fontSerif(fitBrandSize(ctx, brand.name, 116, 32, 18));
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(brand.name, stampX + 72, stampY + 29);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.ink;
  ctx.font = fontSans(26, 800);
  ctx.fillText(brand.tagline, stampX, 1342);
  ctx.fillStyle = COLORS.muted;
  ctx.font = fontMono(18);
  ctx.fillText(brand.archive, stampX, 1378);

  let host = input.url;
  try {
    host = new URL(input.url).host;
  } catch {
    // 保留完整地址作为兜底。
  }
  ctx.fillStyle = COLORS.ink;
  ctx.font = fontMono(18);
  ctx.fillText(fitWithEllipsis(ctx, host, 640), stampX, 1412);

  const qrFrame = 196;
  const qrX = WIDTH - PAD - qrFrame;
  const qrY = 1190;

  ctx.fillStyle = COLORS.card;
  ctx.fillRect(qrX, qrY, qrFrame, qrFrame);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 5;
  ctx.strokeRect(qrX, qrY, qrFrame, qrFrame);

  if (qr) {
    const inset = 12;
    ctx.drawImage(
      qr,
      qrX + inset,
      qrY + inset,
      qrFrame - inset * 2,
      qrFrame - inset * 2,
    );
  }

  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.muted;
  ctx.font = fontSans(20, 600);
  ctx.fillText(QR_CAPTION[input.locale], qrX + qrFrame / 2, 1422);
  ctx.textAlign = "left";
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`图片加载失败：${src}`));
    image.src = src;
  });
}

export async function renderShareCard(
  input: ShareCardInput,
): Promise<ShareCardAsset> {
  if (typeof document === "undefined") {
    throw new Error("分享卡片只能在浏览器中生成");
  }

  await document.fonts?.ready.catch(() => undefined);

  const qrUrl = await QRCode.toDataURL(input.url, {
    width: 640,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: COLORS.ink, light: COLORS.card },
  });

  const [cover, qr] = await Promise.all([
    input.coverUrl
      ? loadImage(input.coverUrl).catch(() => null)
      : Promise.resolve(null),
    loadImage(qrUrl),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("无法创建画布");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  drawPaperTexture(ctx);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, WIDTH - 10, HEIGHT - 10);

  drawTopBar(ctx, input);
  drawCover(ctx, cover, input);
  drawBody(ctx, input);
  drawFooter(ctx, input, qr);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });

  if (!blob) throw new Error("卡片生成失败");

  return {
    blob,
    fileName: `xiaoshihou-${input.id.slice(0, 8)}-${input.locale}.png`,
  };
}
