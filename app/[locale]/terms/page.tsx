import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    metaTitle: "用户协议 · 小时候",
    metaDescription:
      "小时候用户协议：注册、使用规则、用户内容授权与责任边界。",
    title: "用户协议",
    kicker: "TERMS OF SERVICE / 使用规则",
    description:
      "注册、登录、浏览、投稿、补充、评论、发帖、评分与收藏等服务的约定。",
  },
  "zh-tw": {
    metaTitle: "使用者協議 · 小時候",
    metaDescription:
      "小時候使用者協議：註冊、使用規則、使用者內容授權與責任邊界。",
    title: "使用者協議",
    kicker: "TERMS OF SERVICE / 使用規則",
    description:
      "註冊、登入、瀏覽、投稿、補充、評論、發文、評分與收藏等服務的約定。",
  },
  en: {
    metaTitle: "Terms of Service · Childhood",
    metaDescription:
      "Childhood Terms of Service: registration, usage rules, user content licensing, and limits of liability.",
    title: "Terms of Service",
    kicker: "TERMS OF SERVICE",
    description:
      "The rules for registration, login, browsing, submissions, supplements, comments, posts, ratings, and favorites.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

export default async function TermsPage() {
  const locale = await getLocale();
  const copy = COPY[locale];
  return (
    <LegalPage
      docKey="terms"
      title={copy.title}
      kicker={copy.kicker}
      description={copy.description}
    />
  );
}
