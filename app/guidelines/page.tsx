import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "社区公约 · 小时候",
  description: "小时候社区公约与内容规则：可发布内容、禁止内容与处置方式。",
};

export default function GuidelinesPage() {
  return (
    <LegalPage
      docKey="guidelines"
      title="社区公约与内容规则"
      kicker="COMMUNITY GUIDELINES / 社区规则"
      description="哪些内容可以发、哪些不能发，以及本站的审核与处置方式。"
    />
  );
}
