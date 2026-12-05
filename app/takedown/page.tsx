import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "侵权投诉 · 小时候",
  description: "小时候侵权投诉与删除流程：通知、删除、反通知与重复侵权政策。",
};

export default function TakedownPage() {
  return (
    <LegalPage
      docKey="takedown"
      title="侵权投诉与删除流程"
      kicker="COPYRIGHT TAKEDOWN / 通知与删除"
      description="著作权、商标权、肖像权、隐私权等侵权投诉，以及违法内容的删除请求。"
    />
  );
}
