# 小时候

怀旧主题网站「小时候」：记录并展示有年代感的老物件、旧游戏、零食与声音，让这些老东西不被遗忘。

当前处于 **M2（浏览与搜索）**，已开放分类浏览、年代筛选、关键词搜索与条目详情。登录、投稿、补充、评论、上传和后台尚未开放。

## 技术栈

- Next.js 16（App Router）+ React 19 + TypeScript
- Tailwind CSS 4（`@tailwindcss/turbopack`）
- PostgreSQL + Drizzle ORM / drizzle-kit
- postgres.js 连接池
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

   按实际情况修改 `DATABASE_URL`。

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
   pnpm db:seed:demo
   ```

   `db:seed` 写入基础标签；`db:seed:demo` 写入 M2 演示条目，可重复执行，不替代 M5 的正式内容。

5. 启动开发服务：

   ```bash
   pnpm dev
   ```

   访问 http://localhost:3000 ，健康检查为 http://localhost:3000/api/v1/health 。

## 页面

| 路径 | 说明 |
| --- | --- |
| `/` | 首页，分类入口与最近收录 |
| `/category/[category]` | 分类列表，支持年代筛选与分页 |
| `/search` | 关键词、分类、年代搜索 |
| `/item/[id]` | 条目详情、主介绍、补充时间线 |

四个页面均在 375 / 768 / 1024 / 1440 宽度验收，无横向滚动。

## 接口

业务接口统一挂载在 `/api/v1/**`。

| 接口 | 说明 |
| --- | --- |
| `GET /api/v1/health` | 数据库连通性检查 |
| `GET /api/v1/items` | 条目列表与搜索，支持 `keyword` / `category` / `decade` / `page` / `pageSize` |
| `GET /api/v1/items/[id]` | 条目详情，含别名、标签与补充 |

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

健康检查正常返回 200，数据库不可用返回 503；条目不存在返回 404，参数不合法返回 400。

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
| `pnpm db:seed:demo` | 幂等写入 M2 演示条目 |

## 目录结构

```text
app/                 Next.js 页面与 Route Handler
  api/v1/health/     健康检查
  api/v1/items/      条目列表与详情接口
  category/[category]/ 分类页
  item/[id]/         详情页
  search/            搜索页
components/          共享 UI 组件
db/
  schema.ts          Drizzle 数据模型
  index.ts           数据库连接
  seed.ts            基础标签种子
  seed-demo.ts       M2 演示条目种子
drizzle/             迁移文件
lib/
  categories.ts      分类与年代常量
  items.ts           条目查询层
  env.ts             环境变量校验
  api/response.ts    统一响应结构
```

## 数据模型（M1）

用户、会话、物品、物品别名、物品图片、标签、物品标签、补充、评论、评论图片，共 10 张表。

- 分类固定四类：`used` / `play` / `eat` / `watch`
- 物品状态：`draft` / `published` / `offline`
- 内容状态：`visible` / `hidden` / `deleted`（评论与补充共用，软删除）
- 物品支持 `merged_into_id` 合并跳转、`comment_count` 冗余计数
- 评论表已预留，首版不做楼中楼，因此没有 `parent_id`

## 已知限制

- 鉴权库尚未接入，登录流程属于 M3；M2 仍只读浏览。
- 演示条目由 `demo_curator` 账号持有，仅用于 M2 联调，M5 会替换为正式种子内容。
- 合并条目的永久跳转使用 Next.js `permanentRedirect`（308），与产品文档中的 301 语义一致但状态码不同。
- 已关闭 Next.js Cache Components，改为请求时动态渲染，以保证 404 状态码正确。
- 字体使用系统字体栈（宋体标题 + 系统黑体正文），尚未接入 Noto 字体子集。
- 本地验证使用 Homebrew PostgreSQL，Docker 守护进程未启动；`docker-compose.yml` 已提供但未实机验证。
- 条目封面目前为分类占位图，M5 接入 OSS 图片后替换。

## 安全

- `.env` 已被忽略，仓库只提交 `.env.example` 占位值。
- 密码字段只存哈希（`password_hash`），M3 接入时使用 scrypt 或 argon2id。
- 上传、登录、限流等安全能力在对应里程碑实现。
