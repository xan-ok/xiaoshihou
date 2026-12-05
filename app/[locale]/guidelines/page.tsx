import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    metaTitle: "社区公约 · 小时候",
    metaDescription: "小时候社区公约与内容规则：可发布内容、禁止内容与处置方式。",
    title: "社区公约与内容规则",
    kicker: "COMMUNITY GUIDELINES / 社区规则",
    description: "哪些内容可以发、哪些不能发，以及本站的审核与处置方式。",
  },
  "zh-tw": {
    metaTitle: "社群公約 · 小時候",
    metaDescription: "小時候社群公約與內容規則：可發布內容、禁止內容與處置方式。",
    title: "社群公約與內容規則",
    kicker: "COMMUNITY GUIDELINES / 社群規則",
    description: "哪些內容可以發、哪些不能發，以及本站的審核與處置方式。",
  },
  en: {
    metaTitle: "Community Guidelines · Childhood",
    metaDescription:
      "Childhood community guidelines and content rules: what may be posted, what is prohibited, and how we moderate.",
    title: "Community Guidelines and Content Rules",
    kicker: "COMMUNITY GUIDELINES",
    description:
      "What may be posted, what is prohibited, and how the site reviews and handles content.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

export default async function GuidelinesPage() {
  const locale = await getLocale();
  const copy = COPY[locale];
  return (
    <LegalPage
      docKey="guidelines"
      title={copy.title}
      kicker={copy.kicker}
      description={copy.description}
    />
  );
}
