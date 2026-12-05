import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    metaTitle: "隐私政策 · 小时候",
    metaDescription: "小时候隐私政策：收集的数据、Cookie、跨境传输与权利行使。",
    title: "隐私政策",
    kicker: "PRIVACY POLICY / 数据说明",
    description:
      "说明本站收集哪些信息、如何使用与保存，以及你可以如何行使权利。",
  },
  "zh-tw": {
    metaTitle: "隱私政策 · 小時候",
    metaDescription: "小時候隱私政策：收集的資料、Cookie、跨境傳輸與權利行使。",
    title: "隱私政策",
    kicker: "PRIVACY POLICY / 資料說明",
    description:
      "說明本站收集哪些資訊、如何使用與保存，以及你可以如何行使權利。",
  },
  en: {
    metaTitle: "Privacy Policy · Childhood",
    metaDescription:
      "Childhood Privacy Policy: data collected, cookies, cross-border transfers, and exercising your rights.",
    title: "Privacy Policy",
    kicker: "PRIVACY POLICY",
    description:
      "What information we collect, how we use and retain it, and how you can exercise your rights.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const copy = COPY[locale];
  return (
    <LegalPage
      docKey="privacy"
      title={copy.title}
      kicker={copy.kicker}
      description={copy.description}
    />
  );
}
