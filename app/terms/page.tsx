import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "用户协议 · 小时候",
  description: "小时候用户协议：注册、使用规则、用户内容授权与责任边界。",
};

export default function TermsPage() {
  return (
    <LegalPage
      docKey="terms"
      title="用户协议"
      kicker="TERMS OF SERVICE / 使用规则"
      description="注册、登录、浏览、投稿、补充、评论、发帖、评分与收藏等服务的约定。"
    />
  );
}
