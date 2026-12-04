import "dotenv/config";
import { sql } from "drizzle-orm";
import { db, sql as client } from "./index";
import { tags } from "./schema";

const seedTags = [
  { name: "老物件", slug: "laowujian" },
  { name: "家电", slug: "jiadian" },
  { name: "玩具", slug: "wanju" },
  { name: "线下游戏", slug: "xianxia-youxi" },
  { name: "红白机", slug: "hongbaiji" },
  { name: "零食", slug: "lingshi" },
  { name: "冷饮", slug: "lengyin" },
  { name: "动画", slug: "donghua" },
  { name: "儿歌", slug: "erge" },
  { name: "老广告", slug: "laoguanggao" },
];

async function seed() {
  await db.insert(tags).values(seedTags).onConflictDoNothing();

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(tags);

  console.log(`种子数据完成，tags 共 ${count} 条`);
}

seed()
  .catch((error) => {
    console.error("种子数据执行失败", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
