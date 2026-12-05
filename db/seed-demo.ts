import "dotenv/config";
import { eq, inArray, sql } from "drizzle-orm";
import { db, sql as client } from "./index";
import {
  itemAliases,
  itemTags,
  items,
  supplements,
  tags,
  users,
} from "./schema";

const DEMO_USERNAME = "demo_curator";

const demoItems = [
  {
    title: "搪瓷缸",
    category: "used" as const,
    yearStart: 1960,
    yearEnd: 1995,
    summary: "印着红字和白花的搪瓷杯，喝水、泡茶、装热水都靠它。",
    content:
      "搪瓷缸是很多家庭的日常器物。白底、蓝边或红边，杯身常印着厂名、奖字或花鸟图案。\n\n它耐摔、好洗，也常被当作单位发放的纪念品。掉瓷之后露出的黑色铁皮，是不少人共同的记忆。",
    aliases: ["搪瓷杯", "茶缸", "洋瓷缸"],
    tags: ["laowujian"],
    supplement: "我家那只缸是厂里发的，缸底还印着先进工作者。",
  },
  {
    title: "蝴蝶牌缝纫机",
    category: "used" as const,
    yearStart: 1970,
    yearEnd: 1995,
    summary: "脚踏式老缝纫机，缝衣服、改裤脚，也是家里的重要家当。",
    content:
      "蝴蝶牌缝纫机是上世纪七八十年代常见的家用缝纫机。黑色机身上有金色花纹，下面连着脚踏板。\n\n布票年代，很多衣服都是在家踩着缝纫机做出来的。机器不用时会被罩上布套，台面还能当小书桌。",
    aliases: ["缝纫机", "蝴蝶牌"],
    tags: ["jiadian", "laowujian"],
  },
  {
    title: "老式台扇",
    category: "used" as const,
    yearStart: 1980,
    yearEnd: 2000,
    summary: "金属网罩、三档按钮，夏天摇头时咯吱作响的台扇。",
    content:
      "老式台扇多为金属网罩和塑料扇叶，底座上有三个按键，分别控制风速和摇头。\n\n停电的夏夜，一家人会把风扇搬到院子里，伴着蝉鸣和扇叶声睡觉。",
    aliases: ["台扇", "电风扇"],
    tags: ["jiadian"],
  },
  {
    title: "弹珠",
    category: "play" as const,
    yearStart: 1970,
    yearEnd: 2005,
    summary: "玻璃球里的彩色花纹，在地上弹来弹去，是课间最熟悉的玩具。",
    content:
      "弹珠也叫玻璃球、波子，透明或半透明，里面有彩色花纹。孩子们在地上挖小坑，用拇指弹射互相碰撞。\n\n赢来的弹珠会被装进铁盒或布袋，按颜色和花纹分类，是一份小小的收藏。",
    aliases: ["玻璃球", "波子"],
    tags: ["wanju", "xianxia-youxi"],
    supplement: "最受欢迎的是里面带螺旋花纹的那种，输了会心疼一整天。",
  },
  {
    title: "丢沙包",
    category: "play" as const,
    yearStart: 1970,
    yearEnd: 2000,
    summary: "碎布缝成的小沙包，丢来丢去，操场和胡同都能玩。",
    content:
      "沙包通常用碎布缝成小口袋，里面装沙子或豆子。玩法有丢沙包、踢沙包、夹沙包等。\n\n下课铃一响，几个人就能凑成一局。沙包落在身上不疼，但被砸中就要下场。",
    aliases: ["沙包", "打沙包"],
    tags: ["wanju", "xianxia-youxi"],
  },
  {
    title: "小霸王学习机",
    category: "play" as const,
    yearStart: 1988,
    yearEnd: 2005,
    summary: "插卡带、接电视，名义上是学习机，实际上多半用来打游戏。",
    content:
      "小霸王学习机接上电视和手柄，插上黄色卡带就能玩。键盘、开机画面和「学习」字样，让它看起来像一台正经的学习设备。\n\n魂斗罗、超级玛丽、坦克大战，是很多人最早接触的电子游戏。",
    aliases: ["小霸王", "红白机", "FC"],
    tags: ["hongbaiji", "wanju"],
    supplement: "卡带接触不良时，要拔出来吹一吹再插回去。",
  },
  {
    title: "老冰棍",
    category: "eat" as const,
    yearStart: 1970,
    yearEnd: 2005,
    summary: "白糖水冻成的冰棍，裹着薄纸，夏天校门口最常见。",
    content:
      "老冰棍的做法简单，糖水冻成冰，装进纸套或用木棍挑着卖。\n\n卖冰棍的人骑着自行车，后座绑着白色泡沫箱，箱子上盖着棉被。听到叫卖声，孩子们会攥着零钱跑出去。",
    aliases: ["冰棍", "棒冰"],
    tags: ["lengyin", "lingshi"],
  },
  {
    title: "辣条",
    category: "eat" as const,
    yearStart: 1990,
    yearEnd: 2005,
    summary: "一毛钱一包的辣味面筋，油亮、咸辣，是放学路上的快乐。",
    content:
      "辣条多装在透明小袋里，红油发亮，吃起来又辣又香。\n\n小卖部门口常常摆着一大袋，按根或按包卖。吃完手指上留着红油，要舔干净才舍得洗手。",
    aliases: ["辣片", "面筋"],
    tags: ["lingshi"],
  },
  {
    title: "麦乳精",
    category: "eat" as const,
    yearStart: 1970,
    yearEnd: 1995,
    summary: "铁罐装的冲饮，麦芽和奶粉的香味，是很多人记忆里的营养品。",
    content:
      "麦乳精装在铁罐里，舀几勺用热水冲开，香甜浓稠。\n\n它常被当作探望病人或走亲访友的礼物。孩子也会偷偷干吃，结块的部分尤其香。",
    aliases: ["乐口福", "麦乳精"],
    tags: ["lingshi"],
  },
  {
    title: "西游记动画",
    category: "watch" as const,
    yearStart: 1980,
    yearEnd: 2005,
    summary: "「猴哥猴哥」的旋律一响，就知道暑假开始了。",
    content:
      "动画版《西游记》是很多人童年的固定节目。片头曲、金箍棒和腾云驾雾的画面，构成了对神话世界最早的想象。\n\n它常在暑假重播，主题曲也成了几代人都会哼的旋律。",
    aliases: ["西游记", "动画西游记"],
    tags: ["donghua", "erge"],
  },
  {
    title: "黑猫警长",
    category: "watch" as const,
    yearStart: 1984,
    yearEnd: 2000,
    summary: "「眼睛瞪得像铜铃」，一部只有几集却让人记很多年的动画。",
    content:
      "《黑猫警长》以森林警局破案为主线，警长带着白猫警士追捕一只耳等反派。\n\n它的画面和配乐辨识度很高，主题曲至今仍被反复提起。",
    aliases: ["黑猫警长"],
    tags: ["donghua", "erge"],
  },
  {
    title: "电视广告",
    category: "watch" as const,
    yearStart: 1980,
    yearEnd: 2000,
    summary: "「今年过节不收礼」之前，那些短小、重复、朗朗上口的广告。",
    content:
      "老电视广告时长很短，却常常比节目更让人记住。广告歌、口号和画面反复播放，慢慢变成了日常语言。\n\n很多人至今还能背出几句广告词，却未必记得产品后来去了哪里。",
    aliases: ["广告", "广告歌", "电视广告"],
    tags: ["laoguanggao"],
  },
];

const demoTags = [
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

async function seedDemo() {
  await db.insert(tags).values(demoTags).onConflictDoNothing();

  const tagRows = await db.select({ id: tags.id, slug: tags.slug }).from(tags);
  const tagIdBySlug = new Map(tagRows.map((row) => [row.slug, row.id]));

  const [existingUser] = await db
    .select()
    .from(users)
    .where(sql`lower(${users.username}) = lower(${DEMO_USERNAME})`)
    .limit(1);

  const demoUser =
    existingUser ??
    (
      await db
        .insert(users)
        .values({
          username: DEMO_USERNAME,
          passwordHash: "!demo-account-disabled",
          role: "admin",
        })
        .returning()
    )[0];

  const existingItems = await db
    .select({ id: items.id, title: items.title })
    .from(items)
    .where(
      inArray(
        items.title,
        demoItems.map((item) => item.title),
      ),
    );

  const itemIdByTitle = new Map(
    existingItems.map((item) => [item.title, item.id]),
  );

  for (const [index, demo] of demoItems.entries()) {
    let itemId = itemIdByTitle.get(demo.title);

    if (!itemId) {
      const [inserted] = await db
        .insert(items)
        .values({
          title: demo.title,
          category: demo.category,
          yearStart: demo.yearStart,
          yearEnd: demo.yearEnd,
          summary: demo.summary,
          content: demo.content,
          status: "published",
          approvedAt: new Date(Date.now() - index * 86_400_000),
          createdBy: demoUser.id,
          createdAt: new Date(Date.now() - index * 86_400_000),
        })
        .returning({ id: items.id });
      itemId = inserted.id;
    }

    await db
      .insert(itemAliases)
      .values(
        demo.aliases.map((alias) => ({
          itemId,
          alias,
        })),
      )
      .onConflictDoNothing();

    const itemTagValues = demo.tags
      .map((slug) => tagIdBySlug.get(slug))
      .filter((tagId): tagId is string => Boolean(tagId))
      .map((tagId) => ({ itemId, tagId }));

    if (itemTagValues.length > 0) {
      await db.insert(itemTags).values(itemTagValues).onConflictDoNothing();
    }

    if (demo.supplement) {
      const [{ total }] = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(supplements)
        .where(eq(supplements.itemId, itemId));

      if (total === 0) {
        await db.insert(supplements).values({
          itemId,
          userId: demoUser.id,
          content: demo.supplement,
        });
      }
    }
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(items);

  console.log(`演示数据完成，items 共 ${count} 条（含非演示数据）`);
}

seedDemo()
  .catch((error) => {
    console.error("演示种子执行失败", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
