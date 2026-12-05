import { readFileSync } from "node:fs";
import { join } from "node:path";

export const LEGAL_VERSION = "v1.0";
export const LEGAL_EFFECTIVE_DATE = "2026-12-05";
export const LEGAL_OPERATOR = "个人运营";
export const LEGAL_CONTACT_EMAIL = "hello@xiaoshihou.com";
export const LEGAL_CONTACT_NOTE = "测试用，上线前替换";

export const LEGAL_TERMS_VERSION = LEGAL_VERSION;
export const LEGAL_PRIVACY_VERSION = LEGAL_VERSION;

export type LegalDocKey = "terms" | "privacy" | "guidelines" | "takedown";

const LEGAL_FILES: Record<LegalDocKey, string> = {
  terms: "terms-of-service.md",
  privacy: "privacy-policy.md",
  guidelines: "community-guidelines.md",
  takedown: "copyright-takedown.md",
};

const PLACEHOLDERS: Record<string, string> = {
  "{{OPERATOR_NAME}}": LEGAL_OPERATOR,
  "{{CONTACT_EMAIL}}": LEGAL_CONTACT_EMAIL,
  "{{EFFECTIVE_DATE}}": LEGAL_EFFECTIVE_DATE,
  "{{GOVERNING_LAW}}": "中华人民共和国香港特别行政区法律",
  "{{JURISDICTION}}": "香港特别行政区法院",
};

export function readLegalDoc(key: LegalDocKey) {
  const raw = readFileSync(
    join(process.cwd(), "docs", "legal", LEGAL_FILES[key]),
    "utf8",
  );

  return raw.replace(
    /\{\{[A-Z_]+\}\}/g,
    (placeholder) => PLACEHOLDERS[placeholder] ?? placeholder,
  );
}
