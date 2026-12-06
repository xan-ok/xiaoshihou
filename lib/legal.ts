import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "./i18n/config";

export type LegalDocKey = "terms" | "privacy" | "guidelines" | "takedown";

/** 各文档独立版本：新增统计说明只提升隐私政策版本。 */
export const LEGAL_DOC_VERSIONS: Record<LegalDocKey, string> = {
  terms: "v1.0",
  privacy: "v1.1",
  guidelines: "v1.0",
  takedown: "v1.0",
};

export const LEGAL_DOC_EFFECTIVE_DATES: Record<LegalDocKey, string> = {
  terms: "2026-12-05",
  privacy: "2026-12-06",
  guidelines: "2026-12-05",
  takedown: "2026-12-05",
};

export const LEGAL_VERSION = LEGAL_DOC_VERSIONS.terms;
export const LEGAL_EFFECTIVE_DATE = LEGAL_DOC_EFFECTIVE_DATES.terms;
export const LEGAL_OPERATOR = "个人运营";
export const LEGAL_CONTACT_EMAIL = "hello@xiaoshihou.com";

export const LEGAL_CONTACT_NOTE = {
  "zh-cn": "测试用，上线前替换",
  "zh-tw": "測試用，上線前替換",
  en: "for testing; replace before launch",
} as const;

export const LEGAL_OPERATOR_LABEL = {
  "zh-cn": "个人运营",
  "zh-tw": "個人營運",
  en: "Individual operator",
} as const;

export const LEGAL_TERMS_VERSION = LEGAL_DOC_VERSIONS.terms;
export const LEGAL_PRIVACY_VERSION = LEGAL_DOC_VERSIONS.privacy;

const LEGAL_FILES: Record<LegalDocKey, string> = {
  terms: "terms-of-service.md",
  privacy: "privacy-policy.md",
  guidelines: "community-guidelines.md",
  takedown: "copyright-takedown.md",
};

const PLACEHOLDERS: Record<Locale, Record<string, string>> = {
  "zh-cn": {
    "{{OPERATOR_NAME}}": LEGAL_OPERATOR,
    "{{CONTACT_EMAIL}}": LEGAL_CONTACT_EMAIL,
    "{{EFFECTIVE_DATE}}": LEGAL_EFFECTIVE_DATE,
    "{{GOVERNING_LAW}}": "中华人民共和国香港特别行政区法律",
    "{{JURISDICTION}}": "香港特别行政区法院",
  },
  "zh-tw": {
    "{{OPERATOR_NAME}}": LEGAL_OPERATOR_LABEL["zh-tw"],
    "{{CONTACT_EMAIL}}": LEGAL_CONTACT_EMAIL,
    "{{EFFECTIVE_DATE}}": LEGAL_EFFECTIVE_DATE,
    "{{GOVERNING_LAW}}": "中華人民共和國香港特別行政區法律",
    "{{JURISDICTION}}": "香港特別行政區法院",
  },
  en: {
    "{{OPERATOR_NAME}}": LEGAL_OPERATOR_LABEL.en,
    "{{CONTACT_EMAIL}}": LEGAL_CONTACT_EMAIL,
    "{{EFFECTIVE_DATE}}": LEGAL_EFFECTIVE_DATE,
    "{{GOVERNING_LAW}}":
      "the laws of the Hong Kong Special Administrative Region of the People's Republic of China",
    "{{JURISDICTION}}":
      "the courts of the Hong Kong Special Administrative Region",
  },
};

export function readLegalDoc(key: LegalDocKey, locale: Locale = "zh-cn") {
  const file = LEGAL_FILES[key];
  const path =
    locale === "zh-cn"
      ? join(process.cwd(), "docs", "legal", file)
      : join(process.cwd(), "docs", "legal", locale, file);

  const raw = readFileSync(path, "utf8");
  const replacements = PLACEHOLDERS[locale];

  return raw.replace(
    /\{\{[A-Z_]+\}\}/g,
    (placeholder) => replacements[placeholder] ?? placeholder,
  );
}
