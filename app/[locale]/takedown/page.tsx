import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    metaTitle: "侵权投诉 · 小时候",
    metaDescription:
      "小时候侵权投诉与删除流程：通知、删除、反通知与重复侵权政策。",
    title: "侵权投诉与删除流程",
    kicker: "COPYRIGHT TAKEDOWN / 通知与删除",
    description:
      "著作权、商标权、肖像权、隐私权等侵权投诉，以及违法内容的删除请求。",
  },
  "zh-tw": {
    metaTitle: "侵權投訴 · 小時候",
    metaDescription:
      "小時候侵權投訴與刪除流程：通知、刪除、反通知與重複侵權政策。",
    title: "侵權投訴與刪除流程",
    kicker: "COPYRIGHT TAKEDOWN / 通知與刪除",
    description:
      "著作權、商標權、肖像權、隱私權等侵權投訴，以及違法內容的刪除請求。",
  },
  en: {
    metaTitle: "Copyright Takedown · Childhood",
    metaDescription:
      "Childhood infringement complaints and takedown process: notice, removal, counter-notice, and repeat infringement policy.",
    title: "Infringement Complaints and Takedown Process",
    kicker: "COPYRIGHT TAKEDOWN / NOTICE AND REMOVAL",
    description:
      "Complaints about copyright, trademark, likeness, privacy, and other rights, plus removal requests for illegal content.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

export default async function TakedownPage() {
  const locale = await getLocale();
  const copy = COPY[locale];
  return (
    <LegalPage
      docKey="takedown"
      title={copy.title}
      kicker={copy.kicker}
      description={copy.description}
    />
  );
}
