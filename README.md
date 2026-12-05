# 小时候

怀旧主题网站「小时候」：记录并展示有年代感的老物件、旧游戏、零食与声音，让这些老东西不被遗忘。

当前处于 **M6（多图、补充审核与个人中心）**：15 件正式条目已上线；投稿支持主图 + 附属图；补充支持文字 + 图片并需管理员审核；新增个人中心、默认头像与评论作者自删；年代筛选覆盖 1900–2005。

## 技术栈

- Next.js 16（App Router）+ React 19 + TypeScript
- Tailwind CSS 4（`@tailwindcss/turbopack`）
- PostgreSQL + Drizzle ORM / drizzle-kit
- postgres.js 连接池
- 自研服务端会话（scrypt + HttpOnly Cookie）
- 项目本地图片存储（`StorageDriver` 适配层，后续可替换为 OSS/CDN）
- Zod 环境变量与接口校验
- pnpm

## 环境要求

- Node.js >= 20.9（本地验证使用 v26）
- pnpm 10+（当前锁定 pnpm 12）
- PostgreSQL 16+（本地验证使用 PostgreSQL 18）
- 可选：Docker（用于 `docker-compose.yml` 启动开发数据库）

## 快速开始

1. 安装依赖：

   ```bash
   pnpm install
   ```

2. 准备环境变量：

   ```bash
   cp .env.example .env
   ```

   按实际情况修改 `DATABASE_URL`。图片默认写入 `storage/uploads`，可用 `UPLOAD_DIR` 覆盖；该目录已加入 `.gitignore`。

3. 启动数据库（二选一）：

   ```bash
   # 方式 A：Docker
   docker compose up -d db

   # 方式 B：本地 PostgreSQL
   createdb xiaoshihou_dev
   ```

4. 执行迁移与种子：

   ```bash
   pnpm db:migrate
   pnpm db:seed
   pnpm db:seed:content
   ```

   `db:seed` 写入基础标签；`db:seed:content` 写入 15 件正式条目，可重复执行，并会替换 M2 演示条目。`db:seed:demo` 仅保留作为早期演示数据脚本。

5. 启动开发服务：

   ```bash
   pnpm dev
   ```

   访问 http://localhost:3000 ，健康检查为 http://localhost:3000/api/v1/health 。

## 页面

所有页面路径均带语言前缀：`/zh-cn`、`/zh-tw`、`/en`；根路径会按 Cookie → IP 归属地 → `Accept-Language` → 简体默认自动跳转。语言机制详见 [docs/i18n.md](docs/i18n.md)。

| 路径 | 说明 |
| --- | --- |
| `/{locale}` | 首页，分类入口与最近收录 |
| `/{locale}/category/[category]` | 分类列表，支持地区与年代筛选、分页 |
| `/{locale}/search` | 关键词、分类、地区、年代搜索 |
| `/{locale}/item/[id]` | 条目详情、附属图、主介绍、补充时间线、评论、举报入口 |
| `/{locale}/plaza` | 怀旧广场列表；帖子作者可删除自己的帖子 |
| `/{locale}/feedback` | 用户反馈表单，支持类型、内容与可选联系邮箱 |
| `/{locale}/me` | 个人中心：简介、头像、我的投稿 / 补充 / 评论、站内信收件箱 |
| `/{locale}/register` | 纯用户名注册 |
| `/{locale}/login` | 纯用户名登录 |
| `/{locale}/submit` | 登录后投稿，主图 + 最多 6 张附属图 |
| `/{locale}/terms` 等 | 用户协议、隐私政策、社区公约、侵权投诉，三语版本 |
| `/{locale}/admin/supplements` | 管理员补充审核：通过 / 拒绝 |
| `/{locale}/admin/reports` | 管理员举报列表：隐藏 / 删除内容、封禁作者、驳回 |
| `/{locale}/admin/feedback` | 管理员反馈列表，可标记待处理 / 处理中 / 已处理 |
| `/{locale}/admin/messages` | 管理员站内信：单个用户发送或全站广播 |

所有页面均在 375 / 768 / 1024 / 1440 宽度验收，无横向滚动。

## 接口

业务接口统一挂载在 `/api/v1/**`。

| 接口 | 说明 |
| --- | --- |
| `GET /api/v1/health` | 数据库连通性检查 |
| `GET /api/v1/items` | 条目列表与搜索，支持 `keyword` / `category` / `decade` / `page` / `pageSize` |
| `POST /api/v1/items` | 登录后投稿，`multipart/form-data`，主图 + 最多 6 张附属图 |
| `GET /api/v1/items/[id]` | 条目详情，含别名、标签、附属图与已通过补充 |
| `POST /api/v1/items/[id]/comments` | 登录后发表评论，`multipart/form-data`，最多 9 张图 |
| `POST /api/v1/comments/[id]/delete` | 评论作者删除自己的条目评论 |
| `POST /api/v1/posts/[id]/delete` | 帖子作者删除自己的广场帖子 |
| `POST /api/v1/post-comments/[id]/delete` | 帖子评论作者删除自己的帖子评论 |
| `PATCH /api/v1/admin/comments/[id]` | 管理员隐藏/恢复评论，`{"status":"hidden"|"visible"}` |
| `DELETE /api/v1/admin/comments/[id]` | 管理员软删除评论 |
| `POST /api/v1/reports` | 登录后举报帖子、条目、评论、补充或用户 |
| `POST /api/v1/feedback` | 提交用户反馈（登录可选，按账号 / IP 限频） |
| `POST /api/v1/items/[id]/supplements` | 登录后提交补充，文字 + 最多 6 图，提交后待审 |
| `POST /api/v1/auth/register` | 纯用户名注册，成功后建立会话 |
| `POST /api/v1/auth/login` | 纯用户名登录 |
| `POST /api/v1/auth/logout` | 退出登录 |
| `GET /api/v1/uploads/[...path]` | 读取本地上传图片 |

成功响应：

```json
{ "data": { "items": [], "pagination": { "page": 1, "pageSize": 12, "total": 0, "totalPages": 1 } } }
```

失败响应：

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "查询参数不合法",
    "details": []
  }
}
```

表单写操作成功时返回 303 跳转；健康检查正常 200、数据库不可用 503；条目不存在 404；参数不合法 400；触发限流 429。

## 脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建 |
| `pnpm start` | 启动生产构建 |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript 类型检查 |
| `pnpm db:generate` | 根据 schema 生成迁移 |
| `pnpm db:migrate` | 执行迁移 |
| `pnpm db:seed` | 幂等写入基础标签 |
| `pnpm db:seed:content` | 幂等写入 15 件正式条目，替换 M2 演示条目 |
| `pnpm db:seed:demo` | 幂等写入早期 M2 演示条目（保留备用） |

## 目录结构

```text
app/                 Next.js 页面与 Route Handler
  [locale]/          三语页面：zh-cn / zh-tw / en
    admin/           管理后台：概览、条目、评论、补充审核、举报、反馈、站内信、用户、账号
    category/[category]/ 分类页
    item/[id]/       详情页
    login/ register/ 账号页
    me/              个人中心
    submit/          投稿页
    search/          搜索页
  api/v1/auth/       注册、登录、退出
  api/v1/items/      列表、详情、投稿、补充、评论
  api/v1/comments/   评论作者删除
  api/v1/admin/      管理员评论隐藏/删除接口
  api/v1/posts/      广场帖子、点赞、收藏、帖子评论
  api/v1/post-comments/ 帖子评论作者删除
  api/v1/reports/    站内举报
  api/v1/feedback/   用户反馈提交
  api/v1/uploads/    本地图片读取
proxy.ts             语言判断与无前缀路径跳转
components/          共享 UI 组件
db/
  schema.ts          Drizzle 数据模型
  index.ts           数据库连接
  seed.ts            基础标签种子
  seed-content.ts    正式条目种子
  seed-translations.ts 种子条目标题/摘要三语
drizzle/             迁移文件
lib/
  auth/              密码、会话、CSRF 与表单响应
  i18n/              语言配置、服务端/客户端取值、API 消息翻译
  legal.ts           按语言读取 docs/legal
  categories.ts      分类、年代与三语标签
  regions.ts         地区与三语标签
  items.ts           条目查询层（按语言取标题/摘要）
  comments.ts        评论列表、分页与计数
  rate-limit.ts      基础内存限流
  storage.ts         本地存储适配层与固定地址
  env.ts             环境变量校验
  api/response.ts    统一响应结构
storage/uploads/     本地图片（已忽略，不提交）
docs/legal/          简中法律文本；en/ 与 zh-tw/ 为对应译文
```

存储配置：

| 变量 | 说明 |
| --- | --- |
| `STORAGE_DRIVER` | 当前仅支持 `local` |
| `UPLOAD_DIR` | 本地图片目录，默认 `storage/uploads`，已忽略不提交 |

图片通过 `/api/v1/uploads/**` 读取，页面与接口返回 `/api/v1/uploads/...` 固定地址。OSS/CDN 恢复时只替换 `StorageDriver` 实现，不改调用方。

## 数据模型

用户、会话、物品、物品别名、物品图片、标签、物品标签、补充、补充图片、评论、评论图片、评分、旧藏、广场帖子、帖子图片、帖子点赞、帖子收藏、帖子评论、举报、反馈、站内信，共 21 张表。

- 分类固定四类：`used` / `play` / `eat` / `watch`
- 物品状态：`draft` / `published` / `offline`；年代校验范围 1900–2100
- 内容状态：`visible` / `hidden` / `deleted`（评论与补充共用，软删除）
- 补充新增 `reviewed_at`：为空表示待审，审核后写入时间；历史补充已迁移为已通过
- 物品支持 `merged_into_id` 合并跳转、`comment_count` 冗余计数
- 评论表支持一级评论，首版不做楼中楼，因此没有 `parent_id`；评论图片最多 9 张
- 投稿附属图存 `item_images`，补充图片存 `supplement_images`，帖子图片存 `post_images`，头像存 `users.avatar_key`
- `reports.target_type` 支持 `post` / `item` / `item_comment` / `post_comment` / `supplement` / `user`
- `feedback` 保存类型、内容、可选联系邮箱与处理状态；登录用户自动关联 `user_id`，匿名反馈为空
- `user_messages` 为管理员单向站内信，按收件人逐条落库，`read_at` 为空表示未读；全站广播会为每位未注销、未封禁用户各生成一条
- `users.email` 为后续版本保留字段，当前可为空，不参与注册与登录

## 认证与安全

- 纯用户名 + 密码；密码使用 scrypt（N=16384, r=8, p=1）加随机盐哈希。
- 会话令牌随机生成，数据库只存 SHA-256；Cookie 为 HttpOnly + SameSite=Lax，生产环境 Secure，30 天过期。
- 写操作校验 Origin/Host，配合 SameSite=Lax 防御 CSRF。
- 登录、注册按 IP 限流 10 次/10 分钟；投稿 10 次/小时、补充 20 次/小时。
- 管理员登录后可在 `/admin/settings` 修改密码；新密码要求 12–72 位。
- 图片仅接受 jpg/png/webp，单张 ≤5MB；写入本地 `storage/uploads`，通过应用内路由读取。
- 投稿支持 1 张主图 + 最多 6 张附属图；补充支持最多 6 张图；头像单图上传。
- 评论正文最多 2000 字，React 默认转义；发布按用户限流，管理员接口校验角色与请求来源。
- 评论作者可删除自己的评论；帖子作者可删除自己的帖子；公开页面的删除入口只对作者本人展示，管理员通过后台处置。
- 用户反馈按账号或 IP 限频 5 条/小时；站内信仅管理员可发送。
- `.env` 已被忽略，仓库只提交 `.env.example` 占位值。

## 已知限制

- 未提供邮箱、找回密码、邮箱验证、登录设备管理；`email` 仅保留字段。
- 限流为单进程内存实现，重启清零，多实例需换共享存储。
- CSRF 使用 Origin/Host + SameSite，未额外实现双提交 Token。
- 图片为本地存储，未压缩、未生成缩略图、未做图片内容深度校验。
- 本地存储依赖单机磁盘，多实例部署需共享存储或替换为 OSS；备份与迁移需单独处理。
- OSS/CDN 暂缓，当前代码不调用 OSS，也不修改 bucket 权限。
- 重复条目只做名称/别名的完全匹配，未做模糊相似度提示。
- 投稿发布后直接可见，不做人工审核。
- 合并条目使用 `permanentRedirect`（308），语义等同 301 但状态码不同；操作不可在界面撤销，不迁移条目图库，仅在目标无封面时继承源封面。
- 已关闭 Next.js Cache Components，改为请求时动态渲染，以保证 404 状态码正确。
- 字体使用系统字体栈；Docker 未实机验证，本地使用 Homebrew PostgreSQL 18。
- 图片存本地 `storage/uploads`，已剥离 EXIF，但未生成多尺寸缩略图。
- M5 的 15 张封面由内置图片生成工具生成，按用户授权未额外做版权审查；配图文件在本地 `storage/` 中，不进入版本库。
- 补充提交后为待审状态，需管理员在 `/admin/supplements` 通过后公开；拒绝不填写理由、不发通知。
- 个人中心列表未分页；头像支持圆形裁剪、拖动与缩放，最终保存 512×512 单图；简介最多 500 字。
- 投稿条目仍为发布后直接可见，不做人工审核；补充需审核。
- 后台统计为基础口径：浏览量在详情页 SSR 时自增，预取或爬虫可能高估。
- 评论软删除保留评论楼层，但会删除图片文件与 `comment_images` 记录；隐藏保留文件但公开页不展示。
- 评论每页 10 条，不支持编辑、楼中楼、点赞与 @；登录用户可举报，管理员后台处置。
- 帖子与评论删除均为软删除：公开列表与计数同步更新，但数据库保留记录，管理员仍可后台查看。
- 条目举报的「删除」沿用条目状态 `offline`，与「隐藏」一样从公开页下线；不做物理删除。
- 站内信广播按收件人逐条写入，用户量大时需要改为共享批次表或消息队列。
- 用户反馈暂不发送邮件通知，后台仅更新处理状态；匿名反馈无法回复。
- M3 基线已提交；本地存储、M3.5 评论、M4 后台、M9 广场与第二阶段反馈 / 站内信已提交。
