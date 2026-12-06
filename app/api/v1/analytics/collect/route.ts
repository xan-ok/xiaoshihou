import { handleAnalyticsCollect } from "@/lib/analytics/server";

export async function POST(request: Request) {
  return handleAnalyticsCollect(request);
}
