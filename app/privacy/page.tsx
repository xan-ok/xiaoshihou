import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "隐私政策 · 小时候",
  description: "小时候隐私政策：收集的数据、Cookie、跨境传输与权利行使。",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      docKey="privacy"
      title="隐私政策"
      kicker="PRIVACY POLICY / 数据说明"
      description="说明本站收集哪些信息、如何使用与保存，以及你可以如何行使权利。"
    />
  );
}
