import "dotenv/config";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db, sql as client } from "./index";
import {
  itemAliases,
  itemTags,
  items,
  supplements,
  tags,
  users,
} from "./schema";

type Category = "used" | "play" | "eat" | "watch";

type ContentItem = {
  title: string;
  category: Category;
  yearStart: number;
  yearEnd: number;
  summary: string;
  content: string;
  aliases: string[];
  tags: string[];
};

// 仅删除 M2 演示条目中不再进入正式内容的部分；用户投稿不在此列。
const DEMO_ONLY_TITLES = ["丢沙包"];

// M2 演示数据附带的补充文案，替换为正式内容时一并清理。
const DEMO_SUPPLEMENT_TEXTS = [
  "我家那只缸是厂里发的，缸底还印着先进工作者。",
  "最受欢迎的是里面带螺旋花纹的那种，输了会心疼一整天。",
  "卡带接触不良时，要拔出来吹一吹再插回去。",
];

const CONTENT_TAGS = [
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
  { name: "文具", slug: "wenju" },
  { name: "广播", slug: "guangbo" },
];

const contentItems: ContentItem[] = [
  {
    title: "搪瓷缸",
    category: "used",
    yearStart: 1960,
    yearEnd: 1995,
    summary:
      "白底红字、杯口一圈蓝边的搪瓷缸，喝水泡茶都靠它，掉瓷后露出的黑铁皮最让人记得。",
    content:
      "搪瓷缸是把搪瓷釉烧在铁胎上的日用品，白底、蓝边或红边，杯身常印着厂名、口号、奖字或花鸟图案。它不怕摔、好清洗，冷热都能装，是上世纪六七十年代到九十年代家庭和单位里最常见的杯子之一。\n\n那时候，搪瓷缸常被当作劳保用品或纪念品发放，缸底印着「先进工作者」「劳动模范」的并不少见。用久了磕出缺口，露出的黑色铁皮会被磨得发亮，许多人仍舍不得扔。\n\n除了喝水，它也常被拿来泡茶、装猪油、当笔筒，甚至给孩子热牛奶。一个缸能用很多年，是那个年代「一物多用」的典型。",
    aliases: ["搪瓷杯", "茶缸", "洋瓷缸"],
    tags: ["laowujian"],
  },
  {
    title: "蝴蝶牌缝纫机",
    category: "used",
    yearStart: 1970,
    yearEnd: 1995,
    summary:
      "黑色机身配金色花纹的脚踏缝纫机，缝衣改裤、做被面都靠它，曾是家庭里的大件。",
    content:
      "蝴蝶牌缝纫机是上世纪七八十年代常见的家用缝纫机品牌，多由上海生产。黑色机身上有金色花纹，台面下连着脚踏板，踩动时皮带带动机头，针脚声细密而有节奏。\n\n在布票和成衣都不充裕的年代，很多衣服、被面、窗帘都是在家踩出来的。机器不用时会被罩上布套，台面收拾干净，还能当小书桌。\n\n对不少孩子来说，缝纫机抽屉里总有彩色线轴、粉片和软尺，踩踏板、转手轮也是童年里偷偷玩过的「大玩具」。",
    aliases: ["缝纫机", "蝴蝶牌", "脚踏缝纫机"],
    tags: ["laowujian", "jiadian"],
  },
  {
    title: "老式台扇",
    category: "used",
    yearStart: 1980,
    yearEnd: 2000,
    summary:
      "金属网罩、三档按键、会摇头的台扇，夏天咯吱作响，是很多家庭的第一件消暑电器。",
    content:
      "老式台扇多为金属网罩、塑料或金属扇叶，底座上有几个按键，分别控制开关、风速和摇头。开起来先是嗡嗡的低鸣，摇头时还会发出轻微的咯吱声。\n\n在空调尚未普及的年代，台扇是夏天的主角。停电的夜晚，人们把风扇搬到院子里，伴着蝉鸣和扇叶声乘凉；也有人把风扇对着放满凉水的盆，指望吹出来的风更凉一些。\n\n扇叶外那层密密的金属网罩，是许多孩子被反复叮嘱「不要伸手」的地方。用久了，网罩上会积一层灰，拆下来刷洗也是夏天的固定家务。",
    aliases: ["台扇", "电风扇", "摇头扇"],
    tags: ["jiadian", "laowujian"],
  },
  {
    title: "军绿色帆布书包",
    category: "used",
    yearStart: 1970,
    yearEnd: 2000,
    summary:
      "军绿色帆布配两条背带，盖子上印着五角星或口号，装过课本也装过午饭。",
    content:
      "军绿色帆布书包是上世纪七八十年代到九十年代常见的书包样式。厚帆布缝成方形包身，翻盖用金属扣或按扣固定，正面常印着五角星、「为人民服务」或学校名称。\n\n它结实、耐脏，能装下课本、作业本和铁皮文具盒。背带磨毛了，家长会找块布缝上；包角开线了，也还能再补一补。\n\n除了上学，它也被拿来装饭盒、装换洗衣物，甚至跟着大人出差。对很多人来说，那股帆布和橡皮擦混在一起的味道，就是学生时代的味道。",
    aliases: ["帆布书包", "军绿书包", "老式书包"],
    tags: ["laowujian", "wenju"],
  },
  {
    title: "弹珠",
    category: "play",
    yearStart: 1970,
    yearEnd: 2005,
    summary:
      "玻璃球里裹着彩色花纹，在地上弹来弹去，赢来的那颗会被小心收进铁盒。",
    content:
      "弹珠也叫玻璃球、波子，透明或半透明，里面有彩色花纹。孩子们在地上挖几个小坑，用拇指把弹珠弹出去，撞中别人的弹珠就算赢。\n\n玩法各地不同：有的比谁先把自己的弹珠弹进坑里，有的直接把对方的弹珠撞出界线。最受欢迎的是里面带螺旋花纹或「猫眼」的弹珠，输掉一颗会心疼很久。\n\n赢来的弹珠被装进铁盒、布袋或玻璃瓶，按颜色和花纹分类。课间十分钟，操场边、胡同口，随时都能蹲下来开一局。",
    aliases: ["玻璃球", "波子", "弹球"],
    tags: ["wanju", "xianxia-youxi"],
  },
  {
    title: "拍洋画",
    category: "play",
    yearStart: 1980,
    yearEnd: 2000,
    summary:
      "印着《西游记》《变形金刚》人物的小画片，拍翻一张赢一张，手掌拍得通红也停不下来。",
    content:
      "洋画是印着动画、神话或武打人物的小画片，一张张裁开，正面是彩色图案，背面常印着编号或说明。孩子们把画片摆在地上，用手掌在旁边拍，靠气流把它翻面，翻了就归自己。\n\n为了赢画片，有人练「拍」、有人练「扇」，还有人把画片微微弯出弧度，让它更容易翻。课间和放学后，地上总围着一圈人，手掌拍得又红又疼也不肯停。\n\n画片上的角色换了一茬又一茬，从孙悟空、哪吒到变形金刚、圣斗士，小小一张纸片，装下了孩子们最早的「收藏」。",
    aliases: ["洋画", "拍画片", "画片"],
    tags: ["wanju", "xianxia-youxi"],
  },
  {
    title: "小霸王学习机",
    category: "play",
    yearStart: 1988,
    yearEnd: 2005,
    summary:
      "接电视、插黄卡，名义上是学习机，实际上多半用来打游戏，是很多人的游戏启蒙。",
    content:
      "小霸王学习机在上世纪九十年代大量进入家庭。它接上电视和手柄，插上黄色游戏卡带就能玩，配套的键盘和「学习」字样，让它看起来像一台正经的教育设备。\n\n魂斗罗、超级马里奥、坦克大战、冒险岛，是很多人最早接触的电子游戏。卡带接触不良时，拔出来吹一吹再插回去，是几乎人人都会的「维修方法」。\n\n除了游戏，它也承担过打字练习、BASIC 入门的功能。多年以后再看到那台灰白色的机器，很多人先想起的不是学习，而是暑假里和伙伴轮流上手柄的下午。",
    aliases: ["小霸王", "红白机", "FC", "学习机"],
    tags: ["hongbaiji", "wanju"],
  },
  {
    title: "跳皮筋",
    category: "play",
    yearStart: 1970,
    yearEnd: 2005,
    summary:
      "一根几米长的橡皮筋，两个人撑着，其他人边跳边唱，从脚踝一直升到头顶。",
    content:
      "跳皮筋只需要一根有弹性的橡皮筋，两头一系，两个人撑开，其他人轮流跳。高度从脚踝、膝盖、腰、肩一路升到头顶，跳不过去就换人撑皮筋。\n\n跳的时候常配着儿歌或顺口溜，边唱边跳，节奏和动作要合上。各地唱词不同，规则也各有各的讲究，但「马兰开花二十一」这类句子，很多人至今还能脱口而出。\n\n课间、放学后、家属院空地上，只要有几个人和一根皮筋，就能玩上很久。它不需要花钱买装备，是那个年代最普及的集体游戏之一。",
    aliases: ["皮筋", "跳橡皮筋"],
    tags: ["xianxia-youxi", "wanju"],
  },
  {
    title: "老冰棍",
    category: "eat",
    yearStart: 1970,
    yearEnd: 2005,
    summary:
      "糖水冻成的冰棍，裹着薄纸或插着木棍，自行车后座的泡沫箱里装着整个夏天。",
    content:
      "老冰棍的做法简单，糖水或绿豆汤冻成冰，装进纸套或用木棍挑着卖。味道不复杂，甜里带着一点冰碴的凉，咬一口能从牙凉到心里。\n\n卖冰棍的人常骑着自行车，后座绑一个白色泡沫箱，箱子上盖着棉被保温。走街串巷的叫卖声一响，孩子们就攥着零钱跑出去。\n\n那时候冰棍几分钱一根，绿豆、红豆、橘子味都算「高级货」。吃完的冰棍棒洗净晾干，还能攒起来玩游戏。",
    aliases: ["冰棍", "棒冰", "冰糕"],
    tags: ["lengyin", "lingshi"],
  },
  {
    title: "麦乳精",
    category: "eat",
    yearStart: 1970,
    yearEnd: 1995,
    summary:
      "铁罐装的冲饮，麦芽和奶粉的香气，热水一冲就是一杯香甜的「营养品」。",
    content:
      "麦乳精装在铁罐里，主要成分是麦芽、乳粉和糖，舀几勺用热水冲开，香甜浓稠。在物资不充裕的年代，它常被当作营养品，用来探望病人或走亲访友。\n\n孩子最喜欢的吃法是干吃：趁大人不注意，舀一勺直接放进嘴里，结块的部分又香又甜。罐子见底后，剩下的碎末也要用手指抹干净。\n\n麦乳精的铁罐后来常被留下来装针线、装螺丝或当存钱罐。一个罐子从食品变成杂物盒，也是很多家庭的日常。",
    aliases: ["乐口福"],
    tags: ["lingshi"],
  },
  {
    title: "辣条",
    category: "eat",
    yearStart: 1990,
    yearEnd: 2005,
    summary:
      "一毛钱一包的辣味面筋，红油发亮、咸辣上头，是放学路上最便宜的快乐。",
    content:
      "辣条多用面粉、豆制品或面筋做成，拌上辣椒、花椒和调味料，装进透明小袋，红油发亮。它价格便宜，一毛、两毛就能买一包，是校门口小卖部最畅销的零食之一。\n\n吃辣条讲究「撕着吃」：先咬开一个小口，再一点点撕，最后连手指上的红油也要舔干净。有人被辣得直吸气，还是忍不住再买一包。\n\n家长和老师常说不卫生，孩子们却照样偷偷买。多年以后，辣条成了包装正规的怀旧零食，但最让人记得的，还是小卖部门口那一大袋散装的味道。",
    aliases: ["辣片", "面筋", "辣条儿"],
    tags: ["lingshi"],
  },
  {
    title: "西游记动画",
    category: "watch",
    yearStart: 1999,
    yearEnd: 2005,
    summary:
      "「猴哥猴哥」的旋律一响，就知道暑假开始了，金箍棒和筋斗云装下了最早的神话想象。",
    content:
      "1999 年播出的动画版《西游记》由中央电视台动画部制作，共 52 集。它把取经故事拆成一集一个单元，人物造型鲜明，片头曲和主题歌传唱很广。\n\n对很多孩子来说，这部动画是第一次系统地把孙悟空、唐僧、猪八戒、沙僧的故事看完整。金箍棒、筋斗云、七十二变，构成了对神话世界最早的想象。\n\n它常在寒暑假重播，主题曲前奏一响，很多人就能跟着哼下去。长大后再看，画风和配音都带着明显的年代感，却依然能让人想起守在电视机前的下午。",
    aliases: ["动画西游记", "猴哥", "央视西游记"],
    tags: ["donghua", "erge"],
  },
  {
    title: "黑猫警长",
    category: "watch",
    yearStart: 1984,
    yearEnd: 1987,
    summary:
      "只有五集却让人记很多年，黑猫警长带着白猫警士破案，主题曲一响就回到童年。",
    content:
      "《黑猫警长》是上海美术电影制片厂在 1984 年至 1987 年间推出的动画片，共五集。故事以森林警局破案为主线，黑猫警长带着白猫警士追捕一只耳等反派。\n\n它的造型和配乐辨识度很高，黑猫警长拔枪、骑摩托的画面，以及「眼睛瞪得像铜铃」的歌词，成为很多人的童年记忆。\n\n五集的体量并不大，却因为反复重播而深入人心。直到今天，提到国产老动画，黑猫警长仍是绕不开的名字。",
    aliases: ["警长"],
    tags: ["donghua"],
  },
  {
    title: "电视广告",
    category: "watch",
    yearStart: 1980,
    yearEnd: 2000,
    summary:
      "节目之间短短几十秒的广告，口号和广告歌反复播放，最后变成了日常语言。",
    content:
      "上世纪八九十年代，电视广告时长很短，却常常比节目更让人记住。保健品、饮料、家电、洗衣粉的广告轮番播出，口号简单、旋律上口，看几遍就会背。\n\n那时候频道不多，广告时间也是全家一起看的「节目」。孩子们模仿广告词，大人们边看边讨论产品，一些广告歌甚至比流行歌曲传唱得更广。\n\n多年以后，很多广告词仍能脱口而出，产品却未必还在。它们像一段段短小的时代注脚，记录着那个年代的商品、审美和说话方式。",
    aliases: ["广告", "广告歌"],
    tags: ["laoguanggao"],
  },
  {
    title: "小喇叭广播",
    category: "watch",
    yearStart: 1956,
    yearEnd: 2005,
    summary:
      "「小喇叭开始广播啦」，中央人民广播电台的少儿节目，用故事和儿歌陪伴了几代人。",
    content:
      "《小喇叭》是中央人民广播电台开办的少儿广播节目，1956 年开播。节目里有故事、儿歌、童话和听众来信，开场的「小喇叭开始广播啦」是很多人熟悉的声音。\n\n在电视机还不普及的年代，收音机是家庭里重要的娱乐工具。孩子们放学回家，搬个小板凳坐在收音机前，听孙敬修爷爷讲故事，是一代人的共同记忆。\n\n后来电视和网络逐渐取代了广播，但《小喇叭》的声音仍留在很多人的童年里。它证明了好故事不一定要有画面，声音本身就能打开一个世界。",
    aliases: ["小喇叭", "小喇叭开始广播啦", "少儿广播"],
    tags: ["erge", "guangbo"],
  },
];

async function seedContent() {
  await db.insert(tags).values(CONTENT_TAGS).onConflictDoNothing();

  const tagRows = await db.select({ id: tags.id, slug: tags.slug }).from(tags);
  const tagIdBySlug = new Map(tagRows.map((row) => [row.slug, row.id]));

  const [existingAdmin] = await db
    .select()
    .from(users)
    .where(eq(users.role, "admin"))
    .orderBy(asc(users.createdAt))
    .limit(1);

  let curator = existingAdmin;

  if (!curator) {
    const [created] = await db
      .insert(users)
      .values({
        username: "demo_curator",
        passwordHash: "!content-seed-account-disabled",
        role: "admin",
      })
      .returning();
    curator = created;
  }

  if (DEMO_ONLY_TITLES.length > 0) {
    await db.delete(items).where(inArray(items.title, DEMO_ONLY_TITLES));
  }

  const existingItems = await db
    .select({ id: items.id, title: items.title })
    .from(items)
    .where(
      inArray(
        items.title,
        contentItems.map((item) => item.title),
      ),
    );

  const itemIdByTitle = new Map(
    existingItems.map((item) => [item.title, item.id]),
  );

  const now = Date.now();
  const formalItemIds: string[] = [];

  for (const [index, item] of contentItems.entries()) {
    let itemId = itemIdByTitle.get(item.title);

    if (!itemId) {
      const [inserted] = await db
        .insert(items)
        .values({
          title: item.title,
          category: item.category,
          yearStart: item.yearStart,
          yearEnd: item.yearEnd,
          summary: item.summary,
          content: item.content,
          status: "published",
          approvedAt: new Date(now - index * 86_400_000),
          createdBy: curator.id,
          createdAt: new Date(now - index * 86_400_000),
        })
        .returning({ id: items.id });
      itemId = inserted.id;
    } else {
      // 只更新主介绍字段；上下线、合并、封面等后台操作在重复执行时保持不变。
      await db
        .update(items)
        .set({
          category: item.category,
          yearStart: item.yearStart,
          yearEnd: item.yearEnd,
          summary: item.summary,
          content: item.content,
          updatedAt: new Date(),
        })
        .where(eq(items.id, itemId));
    }

    formalItemIds.push(itemId);

    // 清理 M2 演示数据里的自我别名，例如「麦乳精 / 麦乳精」。
    await db
      .delete(itemAliases)
      .where(
        and(eq(itemAliases.itemId, itemId), eq(itemAliases.alias, item.title)),
      );

    await db
      .insert(itemAliases)
      .values(item.aliases.map((alias) => ({ itemId: itemId as string, alias })))
      .onConflictDoNothing();

    const itemTagValues = item.tags
      .map((slug) => tagIdBySlug.get(slug))
      .filter((tagId): tagId is string => Boolean(tagId))
      .map((tagId) => ({ itemId: itemId as string, tagId }));

    if (itemTagValues.length > 0) {
      await db.insert(itemTags).values(itemTagValues).onConflictDoNothing();
    }
  }

  await db
    .delete(supplements)
    .where(
      and(
        inArray(supplements.itemId, formalItemIds),
        inArray(supplements.content, DEMO_SUPPLEMENT_TEXTS),
      ),
    );

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(items);
  const [{ published }] = await db
    .select({ published: sql<number>`count(*)::int` })
    .from(items)
    .where(eq(items.status, "published"));

  console.log(
    `正式种子完成：items 共 ${total} 条，已上架 ${published} 条，正式条目 ${contentItems.length} 条。`,
  );
}

seedContent()
  .catch((error) => {
    console.error("正式种子执行失败", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
