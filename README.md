# 小时候

怀旧主题网站「小时候」：记录并展示有年代感的老物件、旧游戏、零食与声音，让这些老东西不被遗忘。项目为**公益、非盈利**定位，不提供支付、打赏、会员或商品交易。

**语言版本：** [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md)

## 三语支持

全站支持简体中文、繁体中文与英文，路径前缀分别为 `/zh-cn`、`/zh-tw`、`/en`。

- 根路径按 Cookie → IP 归属地 → `Accept-Language` → 简体默认自动跳转。
- 手动语言切换写入 `xs_locale` Cookie（1 年）。
- 导航、页面、表单、错误提示、枚举标签均已三语化；种子条目标题/摘要提供三语，正文保留中文原文并标注；用户投稿不自动翻译。
- 用户协议、隐私政策、社区公约、侵权投诉均有三语版本。
- 实现说明见 [docs/i18n.md](docs/i18n.md)。

## 当前功能范围

- **浏览**：首页、四类分类页、关键词/地区/年代搜索、条目详情、公开用户主页。
- **内容**：条目投稿（主图 + 最多 6 张附属图，提交后待审）、条目补充（文字 + 最多 6 图，需审核）、一级评论（最多 9 图）、评分、收藏。
- **广场**：图文/纯文字帖子、推荐/最新/最热、点赞、收藏、评论、作者自删。
- **账号**：用户名注册/登录、个人中心、简介、头像、生日年代标签、投稿等级、自助注销。
- **治理**：站内举报（帖子、条目、评论、补充、用户）、管理员隐藏/删除/封禁、用户反馈、管理员单向站内信。
- **分享**：已上架条目生成 1080×1440 分享卡片 PNG，移动端优先系统分享。
- **后台**：概览、条目上下架/编辑/合并、评论管理、补充审核、帖子管理、举报处理、反馈处理、站内信、用户封禁、管理员改密。
- **内容基线**：种子 110 条条目；95 条由生成工具产出封面，15 条早期封面未留存同源备份。

逐项功能、代码位置、权限、状态机、表、迁移与接口见 [docs/FEATURES.md](docs/FEATURES.md)。

## 技术栈

- Next.js 16（App Router）+ React 19 + TypeScript
- Tailwind CSS 4（`@tailwindcss/turbopack`）
- PostgreSQL + Drizzle ORM / drizzle-kit
- postgres.js 连接池
- 自研服务端会话（scrypt + HttpOnly Cookie）
- 本地图片存储（`StorageDriver` 适配层，后续可替换为 OSS/CDN）
- Zod 环境变量与接口校验
- pnpm

## 环境要求

- Node.js >= 20.9
- pnpm 10+
- PostgreSQL 16+（本地验证使用 PostgreSQL 18）
- 可选：Docker（用于 `docker-compose.yml` 启动开发数据库）

## 本地启动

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

   `db:seed` 写入基础标签；`db:seed:content` 幂等写入 110 条正式条目并绑定种子封面。`db:seed:demo` 仅保留为早期演示数据脚本。

5. 启动开发服务：

   ```bash
   pnpm dev
   ```

   访问 http://localhost:3000 ，健康检查为 http://localhost:3000/api/v1/health 。

## 常用脚本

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
| `pnpm db:seed:content` | 幂等写入 110 条正式条目与种子封面 |
| `pnpm db:seed:demo` | 幂等写入早期演示条目（保留备用） |

## 项目结构

```text
app/                 Next.js 页面与 Route Handler
  [locale]/          三语页面：zh-cn / zh-tw / en
    admin/           管理后台
    category/        分类页
    item/            条目详情
    me/              个人中心
    plaza/           怀旧广场
    u/               公开用户主页
  api/v1/            业务接口
proxy.ts             语言判断与无前缀路径跳转
components/          共享 UI 组件
db/
  schema.ts          Drizzle 数据模型
  seed.ts            基础标签种子
  seed-content.ts    正式条目种子
  seed-translations.ts 种子条目三语标题/摘要
drizzle/             12 个迁移文件（0000–0011）
lib/
  auth/              密码、会话、CSRF 与表单响应
  i18n/              语言配置、服务端/客户端取值、API 消息翻译
  legal.ts           按语言读取 docs/legal
  items.ts           条目查询层
  posts.ts           广场与热度
  categories.ts      分类与三语标签
  regions.ts         地区与三语标签
  reports.ts         举报类型与原因
  feedback.ts        反馈类型与状态
  messages.ts        站内信
  share-card.ts      分享卡片数据与二维码
  storage.ts         本地存储适配层
storage/uploads/     本地图片（已忽略，不提交）
docs/                功能索引、产品/进展、i18n、分享卡片、部署、法律、风险
```

## 文档

| 文档 | 用途 |
| --- | --- |
| [docs/FEATURES.md](docs/FEATURES.md) | 功能总清单与代码索引 |
| [docs/DOC-MAINTENANCE.md](docs/DOC-MAINTENANCE.md) | 文档关联更新 checklist |
| [PRODUCT.md](PRODUCT.md) | 产品范围与已确认决策 |
| [STATUS.md](STATUS.md) | 阶段进展、验收与限制 |
| [docs/i18n.md](docs/i18n.md) | 多语言机制 |
| [docs/share-card.md](docs/share-card.md) | 分享卡片 |
| [docs/deployment/launch-plan.md](docs/deployment/launch-plan.md) | 部署上线方案 |
| [docs/legal/](docs/legal/) | 三语法律文本 |
| [docs/risk/risk-register.md](docs/risk/risk-register.md) | 风险清单 |

## 已知限制

- 未提供邮箱、找回密码、邮箱验证、登录设备管理；`email` 仅保留字段。
- 限流为单进程内存实现，重启清零，多实例需换共享存储。
- 图片为本地存储，未生成多尺寸缩略图；部署或换机需同步 `storage/uploads`。
- 条目未做物理删除；举报中的「删除」实际置为下线。
- 举报无站内通知、申诉工单与自动审核；封禁无到期时间。
- 个人中心列表未分页；用户投稿不自动翻译。
- 部署、OSS/CDN 与 Docker 实机验证暂缓。
