# 小时候

怀旧主题网站「小时候」：记录并展示有年代感的老物件、旧游戏、零食与声音，让这些老东西不被遗忘。

当前处于 **M1（框架与数据模型）**，只开放健康检查接口，登录、投稿、补充、评论、上传、搜索与后台均未开放。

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
   ```

5. 启动开发服务：

   ```bash
   pnpm dev
   ```

   访问 http://localhost:3000 ，健康检查为 http://localhost:3000/api/v1/health 。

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

## 接口约定

业务接口统一挂载在 `/api/v1/**`。

成功响应：

```json
{ "data": { "status": "ok" } }
```

失败响应：

```json
{
  "error": {
    "code": "SERVICE_UNAVAILABLE",
    "message": "数据库不可用",
    "details": {}
  }
}
```

健康检查 `GET /api/v1/health` 会执行一次数据库连通性检查：正常返回 200，数据库不可用返回 503。

## 目录结构

```text
app/                 Next.js 页面与 Route Handler
  api/v1/health/     健康检查
db/
  schema.ts          Drizzle 数据模型
  index.ts           数据库连接
  seed.ts            幂等种子脚本
drizzle/             迁移文件
lib/
  env.ts             环境变量校验
  api/response.ts    统一响应结构
public/              静态资源
```

## 数据模型（M1）

用户、会话、物品、物品别名、物品图片、标签、物品标签、补充、评论、评论图片，共 10 张表。

- 分类固定四类：`used` / `play` / `eat` / `watch`
- 物品状态：`draft` / `published` / `offline`
- 内容状态：`visible` / `hidden` / `deleted`（评论与补充共用，软删除）
- 物品支持 `merged_into_id` 合并跳转、`comment_count` 冗余计数
- 评论表已预留，首版不做楼中楼，因此没有 `parent_id`

## 已知限制

- 鉴权库尚未接入，登录流程属于 M3；M1 只落了 `users` / `sessions` 数据结构。
- 字体使用系统字体栈（宋体标题 + 系统黑体正文），尚未接入 Noto 字体子集。
- 本地验证使用 Homebrew PostgreSQL，Docker 守护进程未启动；`docker-compose.yml` 已提供但未实机验证。
- 尚未初始化 Git 仓库。

## 安全

- `.env` 已被忽略，仓库只提交 `.env.example` 占位值。
- 密码字段只存哈希（`password_hash`），M3 接入时使用 scrypt 或 argon2id。
- 上传、登录、限流等安全能力在对应里程碑实现。
