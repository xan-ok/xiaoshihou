# 小时候 · 功能总清单（唯一索引）

> 版本：v1.1（2026-12-06）
> 定位：本文档是全站功能的**唯一索引**。新增、修改或下线功能时，先改这里，再按 [文档维护规则](DOC-MAINTENANCE.md) 同步其他文档。
> 事实来源：以 `app/`、`lib/`、`db/schema.ts`、`drizzle/` 的实际代码为准；本文档与代码不一致时，以代码为准并立即修正本文档。

## 0. 速查

| 项目 | 事实 |
| --- | --- |
| 技术栈 | Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS 4 + PostgreSQL + Drizzle ORM |
| 语言 | 简体中文 `zh-cn`、繁体中文 `zh-tw`、英文 `en`，路径前缀 `/zh-cn`、`/zh-tw`、`/en` |
| 角色 | `user`（默认）、`admin`（首版仅一个管理员） |
| 内容状态 | 条目 `draft / pending / published / offline`；评论、补充、帖子、帖子评论 `visible / hidden / deleted` |
| 数据表 | 25 张（见第 9 节） |
| 迁移 | `drizzle/0000`–`0014`（见第 9 节） |
| 接口 | 25 个 Route Handler，覆盖 30 个方法（见第 10 节） |
| 统计 | 自建第一方匿名埋点；后台 `/admin/analytics`；原始事件 90 天、聚合长期（见 7.6） |
| 本地入口 | `pnpm dev` → http://localhost:3000，健康检查 `/api/v1/health` |

## 1. 页面与路由

所有页面都在 `app/[locale]/` 下，`locale` 取 `zh-cn`、`zh-tw`、`en`。根路径 `/` 由 [proxy.ts](../proxy.ts) 按 Cookie → `CF-IPCountry` → `Accept-Language` → 简体默认的顺序跳转。

| ID | 路径 | 访问 | 功能 | 代码位置 | 关联文档 |
| --- | --- | --- | --- | --- | --- |
| R-01 | `/{locale}` | 公开 | 首页：搜索带、分类入口、年代跑马灯、最近收录 | `app/[locale]/page.tsx` | [PRODUCT](../PRODUCT.md) 第 10 节 |
| R-02 | `/{locale}/category/[category]` | 公开 | 分类列表：地区、年代筛选、分页、追更分类/年代 | `app/[locale]/category/[category]/page.tsx` | [PRODUCT](../PRODUCT.md) 第 2、4.7 节 |
| R-03 | `/{locale}/search` | 公开 | 关键词 + 分类 + 地区 + 年代搜索、分页、所选分类/年代追更 | `app/[locale]/search/page.tsx` | [i18n](i18n.md) |
| R-04 | `/{locale}/item/[id]` | 公开 | 条目详情：图集、主介绍、补充时间线、评分、收藏、追更、评论、分享、举报 | `app/[locale]/item/[id]/page.tsx` | [PRODUCT](../PRODUCT.md) 第 4 节、[分享卡片](share-card.md) |
| R-05 | `/{locale}/plaza` | 公开 | 怀旧广场：推荐 / 最新 / 最热、分页、发帖入口 | `app/[locale]/plaza/page.tsx` | [PRODUCT](../PRODUCT.md) 4.5 |
| R-06 | `/{locale}/plaza/new` | 登录 | 发布图文或纯文字帖子 | `app/[locale]/plaza/new/page.tsx` | [PRODUCT](../PRODUCT.md) 4.5 |
| R-07 | `/{locale}/plaza/[id]` | 公开 | 帖子详情：正文、图片灯箱、点赞、收藏、评论、举报、作者删除 | `app/[locale]/plaza/[id]/page.tsx` | [PRODUCT](../PRODUCT.md) 4.5 |
| R-08 | `/{locale}/submit` | 登录 | 投稿：主图 + 最多 6 张附属图，提交后待审 | `app/[locale]/submit/page.tsx` | [PRODUCT](../PRODUCT.md) 第 3 节 |
| R-09 | `/{locale}/register` | 公开 | 用户名 + 密码注册，协议与年龄确认 | `app/[locale]/register/page.tsx` | [法律文本说明](README.md) 第 2 节 |
| R-10 | `/{locale}/login` | 公开 | 用户名 + 密码登录 | `app/[locale]/login/page.tsx` | [法律文本说明](README.md) 第 2 节 |
| R-11 | `/{locale}/feedback` | 公开（登录可选） | 反馈类型、内容、可选联系邮箱 | `app/[locale]/feedback/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-12 | `/{locale}/me` | 登录 | 个人中心：简介、头像、生日、等级、退出、注销 | `app/[locale]/me/page.tsx` | [PRODUCT](../PRODUCT.md) 第 6 节 |
| R-13 | `/{locale}/me/submissions` | 登录 | 我的投稿及审核状态 | `app/[locale]/me/submissions/page.tsx` | [PRODUCT](../PRODUCT.md) 第 3 节 |
| R-14 | `/{locale}/me/supplements` | 登录 | 我的补充及审核状态 | `app/[locale]/me/supplements/page.tsx` | [PRODUCT](../PRODUCT.md) 4.1 |
| R-15 | `/{locale}/me/comments` | 登录 | 我的条目评论，可自删 | `app/[locale]/me/comments/page.tsx` | [PRODUCT](../PRODUCT.md) 第 9 节 |
| R-16 | `/{locale}/me/posts` | 登录 | 我的帖子、帖子旧藏，可自删 | `app/[locale]/me/posts/page.tsx` | [PRODUCT](../PRODUCT.md) 4.5 |
| R-17 | `/{locale}/me/favorites` | 登录 | 我的旧藏：收藏的条目 | `app/[locale]/me/favorites/page.tsx` | [PRODUCT](../PRODUCT.md) 4.3 |
| R-18 | `/{locale}/me/inbox` | 登录 | 收件箱：通知与系统消息分栏、未读数、点击通知跳转并标记已读、单条/全部已读 | `app/[locale]/me/inbox/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-19 | `/{locale}/u/[username]` | 公开 | 公开用户主页：头像、简介、年代/等级标签、公开投稿与补充 | `app/[locale]/u/[username]/page.tsx` | [PRODUCT](../PRODUCT.md) 6.3 |
| R-20 | `/{locale}/terms` | 公开 | 用户协议（三语） | `app/[locale]/terms/page.tsx`、`lib/legal.ts` | `docs/legal/terms-of-service.md` |
| R-21 | `/{locale}/privacy` | 公开 | 隐私政策（三语） | `app/[locale]/privacy/page.tsx` | `docs/legal/privacy-policy.md` |
| R-22 | `/{locale}/guidelines` | 公开 | 社区公约与内容规则（三语） | `app/[locale]/guidelines/page.tsx` | `docs/legal/community-guidelines.md` |
| R-23 | `/{locale}/takedown` | 公开 | 侵权投诉与删除流程（三语） | `app/[locale]/takedown/page.tsx` | `docs/legal/copyright-takedown.md` |
| R-24 | `/{locale}/admin` | 管理员 | 后台概览：条目、内容、用户、举报、反馈统计 | `app/[locale]/admin/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-25 | `/{locale}/admin/items` | 管理员 | 条目列表、状态/地区/关键词筛选、状态变更入口 | `app/[locale]/admin/items/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-26 | `/{locale}/admin/items/[id]` | 管理员 | 条目编辑、封面/地区/状态、合并重复条目 | `app/[locale]/admin/items/[id]/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-27 | `/{locale}/admin/comments` | 管理员 | 条目评论列表，隐藏/恢复/软删除 | `app/[locale]/admin/comments/page.tsx` | [PRODUCT](../PRODUCT.md) 第 9 节 |
| R-28 | `/{locale}/admin/supplements` | 管理员 | 补充审核：通过 / 拒绝 | `app/[locale]/admin/supplements/page.tsx` | [PRODUCT](../PRODUCT.md) 4.1 |
| R-29 | `/{locale}/admin/posts` | 管理员 | 广场帖子：公开 / 隐藏 / 软删除 / 恢复 | `app/[locale]/admin/posts/page.tsx` | [PRODUCT](../PRODUCT.md) 4.5 |
| R-30 | `/{locale}/admin/reports` | 管理员 | 举报列表：隐藏、删除、封禁作者、驳回 | `app/[locale]/admin/reports/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-31 | `/{locale}/admin/feedback` | 管理员 | 反馈列表：待处理 / 处理中 / 已处理 | `app/[locale]/admin/feedback/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-32 | `/{locale}/admin/messages` | 管理员 | 站内信：单发 / 全站广播 | `app/[locale]/admin/messages/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-33 | `/{locale}/admin/users` | 管理员 | 用户列表、封禁/解封 | `app/[locale]/admin/users/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-34 | `/{locale}/admin/settings` | 管理员 | 管理员修改密码 | `app/[locale]/admin/settings/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| R-35 | `/{locale}/me/follows` | 登录 | 我追的：关注对象、类型、关注时间，可取消关注 | `app/[locale]/me/follows/page.tsx` | [PRODUCT](../PRODUCT.md) 4.7 |
| R-36 | `/{locale}/admin/analytics` | 管理员 | 数据看板：7/30/自定义区间、访问与留存、漏斗、通知打开、来源、搜索词、语言地区、转化 | `app/[locale]/admin/analytics/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节、本文件 7.6 |

## 2. 前台功能

| ID | 功能 | 行为与边界 | 代码位置 | 关联文档 |
| --- | --- | --- | --- | --- |
| F-01 | 首页与最近收录 | 展示分类入口、年代标签、最近发布条目；人数/条数取实时数据 | `app/[locale]/page.tsx`、`lib/items.ts` | [README](../README.md) |
| F-02 | 分类浏览 | 固定四类 `used/play/eat/watch`；支持地区、年代筛选与分页 | `app/[locale]/category/[category]/page.tsx`、`lib/items.ts` | [PRODUCT](../PRODUCT.md) 第 2 节 |
| F-03 | 搜索 | 关键词匹配标题/别名/标签/地区名；可叠加分类、地区、年代；分页 | `app/[locale]/search/page.tsx`、`app/api/v1/items/route.ts` | [i18n](i18n.md) |
| F-04 | 条目详情 | 图集与灯箱、主介绍、别名、标签、地区、年代、浏览量、作者/补充者标签 | `app/[locale]/item/[id]/page.tsx`、`lib/items.ts` | [PRODUCT](../PRODUCT.md) 第 4 节 |
| F-05 | 条目投稿 | 登录后可投稿；主图 1 张 + 附属图最多 6 张；同一物品先搜索再投；提交后 `pending` | `app/[locale]/submit/page.tsx`、`app/api/v1/items/route.ts` | [PRODUCT](../PRODUCT.md) 第 3 节 |
| F-06 | 条目补充 | 登录后可补充文字 + 最多 6 图；提交后 `reviewed_at` 为空，待管理员审核 | `app/api/v1/items/[id]/supplements/route.ts` | [PRODUCT](../PRODUCT.md) 4.1 |
| F-07 | 评分（怀旧指数） | 登录用户 1–10 星；同用户同条目覆盖旧分；公开页只展示均分与人数 | `app/api/v1/items/[id]/rating/route.ts`、`lib/ratings.ts` | [PRODUCT](../PRODUCT.md) 4.2 |
| F-08 | 收藏（我的旧藏） | 登录用户可收藏/取消收藏条目；个人中心查看；下线/合并后隐藏 | `app/api/v1/items/[id]/favorite/route.ts`、`lib/favorites.ts` | [PRODUCT](../PRODUCT.md) 4.3 |
| F-09 | 分享卡片 | 已上架条目可生成 1080×1440 PNG；客户端 Canvas；移动端优先 `navigator.share`，回退下载 | `components/item-share-card.tsx`、`lib/share-card.ts`、`lib/share-copy.ts` | [分享卡片](share-card.md) |
| F-10 | 条目评论 | 登录后可发文字 + 最多 9 图；一级评论；先发后审；作者可自删 | `app/api/v1/items/[id]/comments/route.ts`、`app/api/v1/comments/[id]/delete/route.ts` | [PRODUCT](../PRODUCT.md) 第 9 节 |
| F-11 | 广场列表 | 推荐 / 最新 / 最热；推荐规则与热度公式见产品文档 | `app/[locale]/plaza/page.tsx`、`lib/posts.ts` | [PRODUCT](../PRODUCT.md) 4.5 |
| F-12 | 发帖 | 标题 2–120 字、正文 1–5000 字、最多 9 图；发布即公开 | `app/[locale]/plaza/new/page.tsx`、`app/api/v1/posts/route.ts` | [PRODUCT](../PRODUCT.md) 4.5 |
| F-13 | 帖子互动 | 「我也记得」点赞、「收进旧藏」收藏、一级评论；互动需登录 | `app/api/v1/posts/[id]/like/route.ts`、`app/api/v1/posts/[id]/favorite/route.ts`、`app/api/v1/posts/[id]/comments/route.ts` | [PRODUCT](../PRODUCT.md) 4.5 |
| F-14 | 帖子自删 | 作者可软删除自己的帖子与帖子评论；公开页同步隐藏 | `app/api/v1/posts/[id]/delete/route.ts`、`app/api/v1/post-comments/[id]/delete/route.ts` | [PRODUCT](../PRODUCT.md) 4.5 |
| F-15 | 公开用户主页 | 展示公开信息与已过审投稿/补充；不展示邮箱、具体生日、后台权限 | `app/[locale]/u/[username]/page.tsx`、`lib/public-users.ts` | [PRODUCT](../PRODUCT.md) 6.3 |
| F-16 | 个人中心 | 编辑简介/头像/生日；查看投稿、补充、评论、帖子、旧藏；退出；注销 | `app/[locale]/me/`、`lib/me-actions.ts` | [PRODUCT](../PRODUCT.md) 第 6 节 |
| F-17 | 注册 / 登录 / 退出 | 纯用户名 + 密码；注册强制勾选协议并确认满 14 周岁；会话 30 天 | `app/[locale]/register/page.tsx`、`app/api/v1/auth/*`、`lib/auth/session.ts` | [法律文本说明](README.md) 第 2 节 |
| F-18 | 注销账号 | 二次确认；清除简介、头像、生日、邮箱、密码；公开内容保留并显示「已注销用户」；管理员不可注销 | `lib/me-actions.ts`、`components/delete-account-card.tsx` | [PRODUCT](../PRODUCT.md) 第 6 节 |
| F-19 | 举报 | 登录用户可举报条目、条目评论、补充、帖子、帖子评论、用户；同一对象只能报一次 | `components/report-form.tsx`、`app/api/v1/reports/route.ts`、`lib/reports.ts` | [社区公约](legal/community-guidelines.md) |
| F-20 | 收件箱与通知 | 分为「通知」与「系统消息」；通知覆盖评论、补充、点赞、收藏、审核、举报与账号状态；显示未读数；点击通知跳转对应内容并标记已读；支持单条与全部已读；无用户间私信 | `app/[locale]/me/inbox/page.tsx`、`lib/notifications.ts`、`lib/messages.ts` | [PRODUCT](../PRODUCT.md) 7.5 |
| F-21 | 用户反馈 | 登录或匿名提交；类型、内容、可选联系邮箱；按账号/IP 限频 5 条/小时 | `app/[locale]/feedback/page.tsx`、`app/api/v1/feedback/route.ts`、`lib/feedback.ts` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| F-22 | 法律页 | 用户协议、隐私政策、社区公约、侵权投诉；三语内容由 `docs/legal/` 读取 | `app/[locale]/terms|privacy|guidelines|takedown/page.tsx`、`lib/legal.ts` | `docs/legal/` |
| F-23 | 语言切换 | 三语前缀；手动切换写 `xs_locale` Cookie（1 年）；根路径自动判断 | `proxy.ts`、`lib/i18n/`、`components/locale-switcher.tsx` | [i18n](i18n.md) |
| F-24 | 图片读取 | 本地上传目录经 `/api/v1/uploads/**` 提供；仅 jpg/png/webp，单张 ≤5MB | `app/api/v1/uploads/[...path]/route.ts`、`lib/storage.ts` | [部署方案](deployment/launch-plan.md) |
| F-25 | 健康检查 | 数据库连通性检查；正常 200，异常 503 | `app/api/v1/health/route.ts` | [部署方案](deployment/launch-plan.md) |
| F-26 | 追更 | 条目详情、分类页与搜索筛选可关注单件物品、分类、年代段；关注对象新增补充或上架新条目时写通知；同一对象每天最多一条；个人中心「我追的」可查看与取消；未登录点追更跳登录并回跳当前页 | `app/api/v1/follows/route.ts`、`lib/follows.ts`、`components/follow-button.tsx`、`app/[locale]/me/follows/page.tsx` | [PRODUCT](../PRODUCT.md) 4.7 |
| F-27 | 第一方匿名埋点 | 自建、不接第三方脚本；匿名 Cookie + 服务端异步写入；记录页面浏览、搜索、筛选、分享卡片、收藏、追更、评分、投稿、补充、注册、通知点击；管理员访问不计入 | `components/analytics-tracker.tsx`、`lib/analytics/`、`app/api/v1/analytics/collect/route.ts` | [PRODUCT](../PRODUCT.md) 第 7 节、本文件 7.6 |

## 3. 后台功能

后台统一入口在 `app/[locale]/admin/`，布局 [admin/layout.tsx](../app/[locale]/admin/layout.tsx) 校验登录与 `role === "admin"`；所有写操作在 [lib/admin-actions.ts](../lib/admin-actions.ts) 内再次 `requireAdmin()`。

| ID | 功能 | 行为与边界 | 代码位置 | 关联文档 |
| --- | --- | --- | --- | --- |
| A-01 | 后台概览 | 条目、评论、帖子、举报、反馈、用户等基础统计；展示通知总量、未读、近 7 天数量与最近通知 | `app/[locale]/admin/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-02 | 条目列表 | 按状态、地区、关键词筛选；查看评分与地区 | `app/[locale]/admin/items/page.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-03 | 条目编辑 | 修改标题、分类、地区、年代、摘要、正文、别名、标签、封面 | `lib/admin-actions.ts` `updateItemAction` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-04 | 条目上架 / 下线 | 仅允许 `published` / `offline`；上线写入 `approved_at`；首次上架向关注该分类/年代的读者写追更通知 | `lib/admin-actions.ts` `setItemStatusAction` | [PRODUCT](../PRODUCT.md) 第 7 节、4.7 |
| A-05 | 条目合并 | 源条目写入 `merged_into_id`，旧链接 308 跳转目标；不可撤消；不迁移图库 | `lib/admin-actions.ts` `mergeItemAction` | [PRODUCT](../PRODUCT.md) 第 3 节 |
| A-06 | 评论管理 | 隐藏 / 恢复 / 软删除条目评论 | `lib/admin-actions.ts` `commentAction`、`app/api/v1/admin/comments/[id]/route.ts` | [PRODUCT](../PRODUCT.md) 第 9 节 |
| A-07 | 补充审核 | 通过置 `visible`，拒绝置 `hidden`，均写 `reviewed_at`；拒绝不通知 | `lib/admin-actions.ts` `reviewSupplementAction` | [PRODUCT](../PRODUCT.md) 4.1 |
| A-08 | 帖子管理 | 公开 / 隐藏 / 软删除 / 恢复 | `lib/admin-actions.ts` `postStatusAction` | [PRODUCT](../PRODUCT.md) 4.5 |
| A-09 | 举报处理 | 隐藏内容、删除内容、封禁作者、驳回举报；处理后写 `resolved_at/resolved_by` | `lib/admin-actions.ts` `resolveReportAction` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-10 | 反馈处理 | 标记待处理 / 处理中 / 已处理 | `lib/admin-actions.ts` `updateFeedbackStatusAction` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-11 | 站内信 | 单发或广播；广播为每位未注销、未封禁用户各写一条 | `lib/admin-actions.ts` `sendMessageAction`、`lib/messages.ts` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-12 | 用户管理 | 封禁 / 解封；封禁立即删除该用户全部会话，公开内容隐藏 | `lib/admin-actions.ts` `banUserAction` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-13 | 修改管理员密码 | 12–72 位；不强制其他设备退出 | `lib/admin-actions.ts` `changePasswordAction` | [PRODUCT](../PRODUCT.md) 第 7 节 |
| A-14 | 数据看板 | 7 天 / 30 天 / 自定义（最多 90 天）；访问量、独立访客、会话、PV、回访与留存、条目漏斗、通知打开、分享回流注册、来源/UTM、搜索词、语言地区、转化 | `app/[locale]/admin/analytics/page.tsx`、`lib/analytics/queries.ts`、`components/analytics-chart.tsx` | [PRODUCT](../PRODUCT.md) 第 7 节、本文件 7.6 |

## 4. 权限与角色

| 能力 | 游客 | 登录用户 | 内容作者 | 管理员 |
| --- | --- | --- | --- | --- |
| 浏览首页/分类/搜索/详情/广场/用户主页 | 是 | 是 | 是 | 是 |
| 注册、登录 | 是 | — | — | — |
| 投稿、补充、评论、发帖、评分、收藏、追更、点赞、举报 | 否 | 是 | 是 | 是 |
| 删除自己的评论/帖子/帖子评论 | 否 | 否 | 是 | 是 |
| 注销自己的账号 | 否 | 是 | 是 | 否（管理员不可自助注销） |
| 修改条目/合并/上下架 | 否 | 否 | 否 | 是 |
| 审核补充、处理举报、管理帖子/评论 | 否 | 否 | 否 | 是 |
| 处理反馈、发送站内信、封禁用户 | 否 | 否 | 否 | 是 |
| 修改管理员密码 | 否 | 否 | 否 | 是 |

- 角色字段：`users.role`，枚举 `user` / `admin`，见 `db/schema.ts`。
- 登录态：`xs_session` HttpOnly Cookie，数据库只存令牌 SHA-256，30 天过期；见 `lib/auth/session.ts`。
- 管理员校验：页面在 `app/[locale]/admin/layout.tsx`，写操作在 `lib/admin-actions.ts` 的 `requireAdmin()`。
- 封禁用户：`users.banned_at` 非空即禁止登录并隐藏公开内容；注销用户：`users.deleted_at` 非空即禁止登录、清除个人资料、保留公开内容。
- 相关文档：[PRODUCT](../PRODUCT.md) 第 6、7 节；[隐私政策](legal/privacy-policy.md) 第 2 节。

## 5. 内容状态机

### 5.1 条目（items）

```text
draft ──投稿/后台编辑──▶ pending ──管理员通过──▶ published ──下线──▶ offline
                                                        ▲              │
                                                        └──重新上架────┘
published ──合并──▶ merged_into_id 指向目标条目（旧链接 308 跳转）
```

| 状态 | 含义 | 进入方式 | 公开可见 |
| --- | --- | --- | --- |
| `draft` | 草稿/历史默认值 | 数据默认值；当前 UI 不直接提供 | 否 |
| `pending` | 待审核 | 用户投稿；管理员编辑 | 否 |
| `published` | 已上架 | 管理员通过/重新上架 | 是 |
| `offline` | 已下线 | 管理员下线；举报处理「删除」 | 否 |

- 状态变更入口：`lib/admin-actions.ts` `setItemStatusAction`（仅 `published` / `offline`）。
- 合并：`merged_into_id`；合并后源条目不再公开，旧地址 308 到目标；见 `mergeItemAction`。
- 条目软删除：当前没有物理删除；举报处理中的「删除」实际置为 `offline`。

### 5.2 补充（supplements）

| 状态 | 含义 | 进入方式 | 公开可见 |
| --- | --- | --- | --- |
| 待审 | `status = visible` 且 `reviewed_at IS NULL` | 用户提交 | 否 |
| 已通过 | `status = visible` 且 `reviewed_at` 非空 | 管理员通过 | 是 |
| 已拒绝 | `status = hidden` 且 `reviewed_at` 非空 | 管理员拒绝 | 否 |
| 已删除 | `status = deleted` | 后台软删除（预留） | 否 |

- 审核入口：`lib/admin-actions.ts` `reviewSupplementAction`；拒绝不填写理由、不发送通知。

### 5.3 评论、帖子、帖子评论（content_status）

| 状态 | 含义 | 公开可见 | 说明 |
| --- | --- | --- | --- |
| `visible` | 正常 | 是 | 默认 |
| `hidden` | 隐藏 | 否 | 管理员隐藏；评论可恢复 |
| `deleted` | 软删除 | 否 | 作者自删或管理员删除；数据库保留记录 |

- 评论删除会同步删除图片文件与 `comment_images` 记录；隐藏保留文件。
- 帖子删除为软删除，公开列表与计数同步更新，管理员仍可后台查看。
- 相关文档：[PRODUCT](../PRODUCT.md) 第 9 节、4.5。

### 5.4 用户状态

| 状态 | 字段 | 行为 |
| --- | --- | --- |
| 正常 | `banned_at IS NULL AND deleted_at IS NULL` | 可登录、公开内容可见 |
| 已封禁 | `banned_at` 非空 | 禁止登录；删除全部会话；公开内容隐藏 |
| 已注销 | `deleted_at` 非空 | 禁止登录；清除简介/头像/生日/邮箱/密码；公开内容保留并显示「已注销用户」 |

- 相关代码：`lib/auth/session.ts`、`lib/admin-actions.ts` `banUserAction`、`lib/me-actions.ts` `deleteAccountAction`。

### 5.5 举报与反馈状态

| 对象 | 状态 | 含义 |
| --- | --- | --- |
| 举报 | `pending` | 待处理 |
| 举报 | `resolved` | 已处理（隐藏/删除/封禁） |
| 举报 | `dismissed` | 已驳回 |
| 反馈 | `pending` | 待处理 |
| 反馈 | `processing` | 处理中 |
| 反馈 | `resolved` | 已处理 |

## 6. 举报与封禁

| 能力 | 事实 | 代码位置 |
| --- | --- | --- |
| 可举报对象 | 帖子、条目、条目评论、帖子评论、补充、用户 | `lib/reports.ts` |
| 举报原因 | 垃圾广告、辱骂攻击、色情低俗、违法危险、未成年人安全、隐私泄露、其他 | `lib/reports.ts` |
| 去重 | 同一登录用户 + 同一对象只能举报一次（唯一索引） | `db/schema.ts` `reports_reporter_target_idx` |
| 管理端动作 | 隐藏内容、删除内容、封禁作者、驳回举报 | `lib/admin-actions.ts` `resolveReportAction` |
| 封禁效果 | 禁止登录、删除全部会话、公开内容隐藏 | `lib/admin-actions.ts` `banUserAction` |
| 解封 | 清空 `banned_at` / `banned_reason` | `lib/admin-actions.ts` `banUserAction` |
| 通知 | 举报处理结果写入举报人通知；补充审核通过/拒绝写入作者通知 | `lib/notifications.ts`、`lib/admin-actions.ts` |
| 相关文档 | [社区公约](legal/community-guidelines.md)、[用户协议](legal/terms-of-service.md) 6.3 | — |

## 7. 反馈、站内信与通知、收藏与评分、分享卡片、追更

### 7.1 反馈

| 项目 | 事实 |
| --- | --- |
| 入口 | 导航、页脚、`/{locale}/feedback` |
| 登录要求 | 登录可选；登录后自动关联 `user_id`，匿名时为空 |
| 字段 | 类型（bug/建议/内容/账号/其他）、内容、可选联系邮箱 |
| 限频 | 按账号或 IP 5 条/小时 |
| 后台 | 列表、待处理/处理中/已处理 |
| 通知 | 不发送邮件通知；匿名反馈无法回复 |
| 代码 | `app/api/v1/feedback/route.ts`、`lib/feedback.ts`、`lib/admin-actions.ts` |

### 7.2 站内信与通知

| 项目 | 事实 |
| --- | --- |
| 收件箱分栏 | 「通知」与「系统消息」两个分栏，各自显示未读数 |
| 系统消息发送方 | 仅管理员 |
| 系统消息收件人 | 单个用户，或全站未注销、未封禁用户 |
| 广播实现 | 每位收件人各写一条 `user_messages` 记录 |
| 通知触发 | 帖子评论、条目评论、条目补充、帖子点赞「我也记得」、帖子收藏「收进旧藏」、投稿审核通过/驳回、补充审核通过/驳回、举报处理结果、账号封禁/解封、关注条目新增补充、关注分类/年代新增上架条目 |
| 通知存储 | `notifications` 只存类型、触发人、目标类型/ID 与 JSON 参数；读取时按收件人当前语言渲染简中/繁中/英文 |
| 合并策略 | 同一条帖子的点赞/收藏按收件人 + 类型 + 目标在 60 分钟内合并为一条，按不同触发人计数；同人重复操作不重复累计 |
| 去重规则 | 自己的行为不通知自己；取消点赞/收藏不产生通知；重复点赞不重复累计人数 |
| 点击行为 | 打开通知即标记已读并跳转到帖子、条目或对应状态页 |
| 用户间私信 | 不支持 |
| 代码 | `lib/notifications.ts`、`lib/messages.ts`、`lib/admin-actions.ts` `sendMessageAction`、`app/[locale]/me/inbox/page.tsx` |

### 7.3 收藏与评分

| 项目 | 事实 |
| --- | --- |
| 条目评分 | 1–10 星；同用户同条目唯一，修改覆盖；只展示均分和人数 |
| 条目收藏 | 登录用户收藏/取消；收藏列表不公开；条目下线/合并后隐藏 |
| 帖子点赞 | 「我也记得」；唯一索引防重复；展示计数 |
| 帖子收藏 | 「收进旧藏」；唯一索引防重复；个人中心可查看 |
| 代码 | `lib/ratings.ts`、`lib/favorites.ts`、`lib/posts.ts`、`app/api/v1/items/[id]/rating/route.ts`、`app/api/v1/items/[id]/favorite/route.ts` |

### 7.4 分享卡片

| 项目 | 事实 |
| --- | --- |
| 展示条件 | 已上架条目；待审、下线、管理员预览不展示 |
| 产物 | 1080×1440 PNG，包含主图、名称、文案、地区、年代、站点标识与二维码 |
| 链接 | 当前条目正式地址 + `utm_source=share_card`、`utm_medium=social`、`utm_campaign=item_share`、`utm_content=card_{category}` |
| 文案 | 分类 × 年代 × 语言，每种组合 3 条，按条目 id 稳定哈希轮换 |
| 分享方式 | 移动端优先带文件 `navigator.share`；不支持时下载 PNG；同时提供复制链接 |
| 实现 | 客户端 Canvas；不新增服务端字体/图片接口 |
| 代码 | `components/item-share-card.tsx`、`lib/share-card.ts`、`lib/share-copy.ts` |
| 文档 | [分享卡片实现说明](share-card.md) |

### 7.5 追更

| 项目 | 事实 |
| --- | --- |
| 可关注对象 | 单件已上架物品、分类 `used/play/eat/watch`、年代段 `1900`–`2000` |
| 入口 | 条目详情页、分类页（分类与当前年代）、搜索结果页（所选分类与年代） |
| 未登录 | 显示「登录后追更」，跳登录页并带当前页 `next`，登录后回跳 |
| 触发 | 关注条目的补充审核通过；关注分类或年代段有首次上架条目；待审与驳回的补充不通知 |
| 限频 | 同一用户 + 同一关注对象每个自然日（Asia/Shanghai）最多一条；分类/年代按对象限频而不是按新条目 |
| 去重 | 自己的操作不通知自己；条目作者、补充作者不重复打扰；同一条补充只提醒一次，兼容旧版提交时通知并按 `supplementId` / 时间回退去重 |
| 通知类型 | `follow_item_supplement`、`follow_category_item`、`follow_decade_item` |
| 三语 | 通知只存类型和参数，收件箱按收件人当前语言渲染；分类名取 `lib/categories.ts`，年代显示为 `1980s` |
| 个人中心 | `/{locale}/me/follows` 按关注时间倒序展示对象、类型、关注时间，可取消关注；未登录由个人中心布局引导登录 |
| 存储 | `follows` 表，`user_id + target_type + target_key` 唯一；`target_key` 存条目 UUID、分类 key 或年代数字字符串 |
| 代码 | `lib/follows.ts`、`app/api/v1/follows/route.ts`、`components/follow-button.tsx`、`app/[locale]/me/follows/page.tsx` |

### 7.6 第一方匿名埋点与数据看板

| 项目 | 事实 |
| --- | --- |
| 原则 | 自建第一方统计，不接第三方脚本、像素或跨站追踪；不存原始 IP，不存用户 ID；管理员访问不计入 |
| 采集 | 页面浏览、条目浏览、搜索、筛选、分享卡片、收藏、追更、评分、投稿、补充、注册、通知点击、收件箱展示 |
| 写入 | 浏览器 `sendBeacon` 优先、`fetch keepalive` 兜底；服务端 `after()` 异步写库，不阻塞页面与接口响应 |
| 匿名身份 | `xs_vid`（1 年）、`xs_sid`（30 分钟滑动）、`xs_attr`（30 天 UTM/来源）；缺失时用加盐哈希 IP 作短期标识 |
| 管理端排除 | collect 接口与服务端事件均检查 `role=admin`，管理员访问/操作直接跳过 |
| 区间 | 最近 7 天、30 天、自定义；自定义最多 90 天，超出自动裁剪；日界 `Asia/Shanghai` |
| 访问指标 | PV=`page_view` 数；独立访客=去重 `visitor_id`；会话数=去重 `session_id`；访问量=按天去重会话之和 |
| 回访与留存 | 7 日回访率=截至区间末日近 7 天有 ≥2 个访问日的访客占比；D1/D7/D30 以区间内首访为 cohort，仅统计已成熟样本，样本为 0 显示 — |
| 漏斗 | 去重访客：`item_view → favorite（仅新增）→ rating → supplement`；被补充条目占比=有补充的条目/有条目浏览的条目 |
| 通知打开率 | `notification_click` / `inbox_view` 的 `metadata.impressions` 之和 |
| 分享回流注册 | `signup` 且 `utm_source` 以 `share` 开头（分享卡片） |
| 来源与搜索 | UTM 来源/媒介、外部域名；搜索词排行与零结果词来自 `search.metadata` |
| 语言与地区 | 语言取 `locale`；地区取 Cloudflare `CF-IPCountry`，仅粗粒度参考 |
| 转化 | 注册转化=`signup` 数/独立访客；投稿转化=`submit` 数/独立访客 |
| 保留 | 原始事件 90 天；`analytics_daily` 每日聚合长期保留；`pnpm analytics:maintenance` 执行 rollup + 清理 |
| 表 | `analytics_events`、`analytics_daily`（迁移 `0014`） |
| 代码 | `lib/analytics/`、`components/analytics-tracker.tsx`、`components/analytics-chart.tsx`、`app/[locale]/admin/analytics/page.tsx`、`scripts/analytics-maintenance.ts` |

## 8. 多语言机制

| 项目 | 事实 | 代码位置 |
| --- | --- | --- |
| 语言 | `zh-cn`、`zh-tw`、`en` | `lib/i18n/config.ts` |
| 路径 | 所有页面带 `/{locale}` 前缀 | `app/[locale]/` |
| 根路径判断 | Cookie `xs_locale` → `CF-IPCountry` → `Accept-Language` → 简体默认 | `proxy.ts` |
| 手动切换 | 写 `xs_locale` Cookie，1 年 | `components/locale-switcher.tsx` |
| 文案 | 各页面 `COPY` 对象；枚举标签集中在 `lib/categories.ts`、`lib/regions.ts`、`lib/user-badges.ts`、`lib/feedback.ts`、`lib/reports.ts` | `lib/i18n/` |
| 数据翻译 | 种子条目标题/摘要三语；正文保留中文原文并标注；用户投稿不自动翻译 | `db/seed-translations.ts`、`lib/items.ts` |
| 法律页 | 简中/繁中/英文三份；由 `lib/legal.ts` 按语言读取 | `docs/legal/` |
| 文档 | 语言判断、翻译边界与限制 | [i18n](i18n.md) |

## 9. 数据表与迁移

### 9.1 数据表（25 张）

| 表 | 用途 | 关键字段/约束 |
| --- | --- | --- |
| `users` | 用户与管理员 | `role`、`bio`、`avatar_key`、`birthday`、`terms_version`、`privacy_version`、`banned_at`、`deleted_at`；用户名/邮箱小写唯一 |
| `sessions` | 服务端会话 | `token_hash` 唯一、`expires_at`、`ip_address`、`user_agent` |
| `items` | 条目 | `title`/`title_en`/`title_zh_tw`、`summary*`、`category`、`region`、`year_start/end`、`status`、`cover_image_url`、`cover_is_ai_generated`、`merged_into_id`、`comment_count`、`view_count` |
| `item_aliases` | 条目别名 | `item_id`、`alias` |
| `item_images` | 投稿附属图 | `item_id`、`url`、`width/height`、`sort_order` |
| `tags` | 标签 | 名称与 slug |
| `item_tags` | 条目-标签关联 | 复合唯一 |
| `supplements` | 条目补充 | `status`、`reviewed_at` |
| `supplement_images` | 补充图片 | `supplement_id`、排序 |
| `comments` | 条目评论 | `status`、`content`；`item_id`、`user_id` |
| `comment_images` | 评论图片 | `comment_id`、排序 |
| `item_ratings` | 评分 | 1–10；`item_id + user_id` 唯一 |
| `item_favorites` | 条目收藏 | `item_id + user_id` 唯一 |
| `posts` | 广场帖子 | `status`、`view_count`、`like_count`、`favorite_count`、`comment_count` |
| `post_images` | 帖子图片 | `post_id`、排序 |
| `post_likes` | 帖子点赞 | `post_id + user_id` 唯一 |
| `post_favorites` | 帖子收藏 | `post_id + user_id` 唯一 |
| `post_comments` | 帖子评论 | `status` |
| `reports` | 举报 | `target_type`、`target_id`、`reason`、`status`、`resolved_at/by`；举报人去重唯一 |
| `feedback` | 反馈 | `type`、`content`、`contact_email`、`status`、`handled_at/by` |
| `user_messages` | 站内信 | `sender_id`、`title`、`content`、`is_broadcast`、`read_at` |
| `notifications` | 站内通知 | `type`、`actor_id`、`target_type`、`target_id`、`params`、`read_at` |
| `follows` | 追更关注 | `user_id`、`target_type`（item/category/decade）、`target_key`；`user_id + target_type + target_key` 唯一 |
| `analytics_events` | 第一方匿名原始事件 | 匿名 `visitor_id`/`session_id`、`name`、`path`、`locale`、`country`、`referrer_domain`、UTM、`item_id`、`metadata`；无 IP、无用户 ID；按 `created_at` 保留 90 天 |
| `analytics_daily` | 每日聚合 | `day + metric + dimension` 唯一；长期保留 |

- 完整定义：[db/schema.ts](../db/schema.ts)。
- 枚举：`item_category`、`item_status`、`item_region`、`content_status`、`report_target_type`、`report_status`、`feedback_type`、`feedback_status`、`user_role`、`notification_type`、`follow_target_type`。

### 9.2 迁移文件

| 迁移 | 内容 |
| --- | --- |
| `0000_*` | 初始表与枚举：用户、会话、条目、标签、条目图片、补充、评论、评论图片 |
| `0001_*` | `users.email` 保留字段 |
| `0002_*` | `items.view_count` |
| `0003_*` | 补充图片、`supplements.reviewed_at`、用户简介/头像、年代边界调整 |
| `0004_*` | 条目状态新增 `pending`；条目收藏与评分表 |
| `0005_*` | `items.approved_at`、`users.birthday` |
| `0006_*` | 广场帖子、帖子图片、点赞、收藏、评论 |
| `0007_*` | `cover_is_ai_generated`、协议/隐私同意版本与时间 |
| `0008_*` | 举报表与枚举、用户封禁字段、`deleted_at` |
| `0009_*` | 地区枚举、`items.region`、地区索引 |
| `0010_*` | 反馈表与枚举、站内信表、举报对象新增 `item` |
| `0011_*` | 条目三语标题/摘要字段 |
| `0012_*` | 通知枚举与 `notifications` 表 |
| `0013_*` | 追更通知类型、`follow_target_type` 枚举与 `follows` 表 |
| `0014_*` | 第一方匿名统计：`analytics_events`、`analytics_daily` 及索引 |

- 迁移目录：[drizzle/](../drizzle/)；命令：`pnpm db:generate`、`pnpm db:migrate`。

## 10. 接口清单

业务接口统一挂载在 `/api/v1/**`。成功响应 `{ "data": ... }`，失败响应 `{ "error": { "code", "message", "details" } }`；表单写操作成功返回 303。

| ID | 方法与路径 | 登录 | 说明 | 代码位置 |
| --- | --- | --- | --- | --- |
| API-01 | `GET /api/v1/health` | 否 | 数据库连通性；正常 200，异常 503 | `app/api/v1/health/route.ts` |
| API-02 | `GET /api/v1/items` | 否 | 条目列表/搜索：`keyword`、`category`、`region`、`decade`、`page`、`pageSize` | `app/api/v1/items/route.ts` |
| API-03 | `POST /api/v1/items` | 是 | 投稿，`multipart/form-data`，主图 + 最多 6 附属图；创建 `pending` | `app/api/v1/items/route.ts` |
| API-04 | `GET /api/v1/items/[id]` | 否 | 条目详情：别名、标签、附属图、已通过补充 | `app/api/v1/items/[id]/route.ts` |
| API-05 | `POST /api/v1/items/[id]/comments` | 是 | 发表评论，文字 + 最多 9 图 | `app/api/v1/items/[id]/comments/route.ts` |
| API-06 | `POST /api/v1/items/[id]/favorite` | 是 | 收藏/取消收藏条目 | `app/api/v1/items/[id]/favorite/route.ts` |
| API-07 | `POST /api/v1/items/[id]/rating` | 是 | 1–10 星评分，覆盖旧分 | `app/api/v1/items/[id]/rating/route.ts` |
| API-08 | `POST /api/v1/items/[id]/supplements` | 是 | 提交补充，文字 + 最多 6 图，待审 | `app/api/v1/items/[id]/supplements/route.ts` |
| API-09 | `POST /api/v1/comments/[id]/delete` | 是 | 评论作者软删除自己的条目评论 | `app/api/v1/comments/[id]/delete/route.ts` |
| API-10 | `PATCH /api/v1/admin/comments/[id]` | 管理员 | 隐藏/恢复评论 `{"status":"hidden"|"visible"}` | `app/api/v1/admin/comments/[id]/route.ts` |
| API-11 | `DELETE /api/v1/admin/comments/[id]` | 管理员 | 软删除评论 | `app/api/v1/admin/comments/[id]/route.ts` |
| API-12 | `POST /api/v1/posts` | 是 | 发帖，`multipart/form-data`，最多 9 图 | `app/api/v1/posts/route.ts` |
| API-13 | `POST /api/v1/posts/[id]/comments` | 是 | 帖子评论，1–1000 字 | `app/api/v1/posts/[id]/comments/route.ts` |
| API-14 | `POST /api/v1/posts/[id]/like` | 是 | 点赞/取消点赞 | `app/api/v1/posts/[id]/like/route.ts` |
| API-15 | `POST /api/v1/posts/[id]/favorite` | 是 | 收藏/取消收藏帖子 | `app/api/v1/posts/[id]/favorite/route.ts` |
| API-16 | `POST /api/v1/posts/[id]/delete` | 是 | 帖子作者软删除自己的帖子 | `app/api/v1/posts/[id]/delete/route.ts` |
| API-17 | `POST /api/v1/post-comments/[id]/delete` | 是 | 帖子评论作者软删除 | `app/api/v1/post-comments/[id]/delete/route.ts` |
| API-18 | `POST /api/v1/reports` | 是 | 举报帖子/条目/评论/补充/用户 | `app/api/v1/reports/route.ts` |
| API-19 | `POST /api/v1/feedback` | 否 | 提交反馈；登录自动关联；按账号/IP 限频 | `app/api/v1/feedback/route.ts` |
| API-20 | `POST /api/v1/auth/register` | 否 | 用户名注册，成功后建立会话 | `app/api/v1/auth/register/route.ts` |
| API-21 | `POST /api/v1/auth/login` | 否 | 用户名登录 | `app/api/v1/auth/login/route.ts` |
| API-22 | `POST /api/v1/auth/logout` | 是 | 退出登录 | `app/api/v1/auth/logout/route.ts` |
| API-23 | `PATCH /api/v1/me/profile` | 是 | 修改简介、生日 | `app/api/v1/me/profile/route.ts` |
| API-24 | `POST /api/v1/me/avatar` | 是 | 上传/裁剪头像，输出 512×512 | `app/api/v1/me/avatar/route.ts` |
| API-25 | `GET /api/v1/uploads/[...path]` | 否 | 读取本地图片 | `app/api/v1/uploads/[...path]/route.ts` |
| API-26 | `POST /api/v1/follows` | 是 | 关注/取消关注条目、分类或年代：`targetType`、`targetKey`、`action=add|remove` | `app/api/v1/follows/route.ts` |
| API-27 | `POST /api/v1/analytics/collect` | 否 | 匿名事件上报；同源 + 限流；管理员返回 204 且不写库；事件在响应后异步写入 | `app/api/v1/analytics/collect/route.ts` |

## 11. 已知限制

- 鉴权为自研服务端会话；无邮箱、找回密码、邮箱验证、登录设备管理。
- CSRF 采用 Origin/Host 校验 + `SameSite=Lax`，未实现双提交 Token。
- 限流为单进程内存实现，重启清零，多实例部署需换成 Redis 等共享存储。
- 统计为第一方匿名口径：清理浏览器 Cookie 会重置访客身份；广告拦截器、被拦截请求或不支持 `sendBeacon` 的浏览器可能漏记；管理员已排除。
- 地区来自 Cloudflare `CF-IPCountry`，仅适合粗粒度分布；未接入 IP 地理库。
- 看板自定义区间最多 90 天，原始事件保留 90 天；每日聚合由 `pnpm analytics:maintenance` 生成，未配置定时任务前需手动运行。
- 统计从本版本上线后开始积累，不回填历史访问；条目原有 `view_count` 与埋点 PV 口径不同，两者不直接相加。
- 图片存本地 `storage/uploads`，未生成多尺寸缩略图；部署或换机需同步目录。
- 图片仅校验 jpg/png/webp 与 5MB；上传时剥离 EXIF（含 GPS），未做图片内容深度校验。
- 条目物理删除未实现；举报处理中的「删除」实际置为 `offline`。
- 合并条目不可在界面撤销，不迁移条目图库，仅当目标无封面时继承源封面。
- 补充审核只有通过/拒绝，不填写理由；审核结果会写入作者通知。
- 举报无申诉工单与自动审核；处理结果会写入举报人通知，封禁无到期时间。
- 评论与帖子评论均为一级评论，不支持楼中楼回复，因此「回复我的评论」通知未接入。
- 通知的点赞/收藏合并窗口为 60 分钟；窗口内按不同触发人计数，不按事件次数叠加。
- 通知读取时按当前页面语言渲染；通知本身不存储任一语言的成品文案。
- 追更通知按 Asia/Shanghai 自然日限频；服务部署在其它时区仍以该时区切日，不按用户本地时区。
- 关注条目后的「新增补充」在管理员审核通过后通知；待审与驳回不通知，旧版本提交时已写的通知在通过时按补充去重。
- 年代段追更按条目年代区间覆盖的十年段匹配，同一件跨年代条目可能同时命中多个年代；「我追的」列表暂未分页。
- 反馈不发送邮件通知；匿名反馈无法回复。
- 站内信仅管理员单向发送；广播按收件人逐条落库，用户量大时需批次表或队列。
- 个人中心列表未分页；内容多时会出现长页面。
- 用户投稿不自动翻译；种子条目正文保留中文原文并标注。
- 后台统计为基础口径：浏览量在详情页 SSR 时自增，预取或爬虫可能高估。
- 无操作审计日志；敏感词为静态词表，需后台审核兜底。
- 部署、OSS/CDN、Docker 实机验证暂缓。

## 12. 关联文档

- [文档总入口](README.md)
- [文档关联更新规则](DOC-MAINTENANCE.md)
- [产品需求与决策](../PRODUCT.md)
- [项目进展与验收](../STATUS.md)
- [多语言实现说明](i18n.md)
- [分享卡片实现说明](share-card.md)
- [部署上线方案](deployment/launch-plan.md)
- [风险清单](risk/risk-register.md)
- [简体 README](../README.md) / [繁体 README](../README.zh-TW.md) / [English README](../README.en.md)
