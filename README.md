# 小时候

怀旧主题网站「小时候」：记录并展示有年代感的老物件、旧游戏、零食与声音，让这些老东西不被遗忘。

当前处于 **M3（账号与投稿补充）**，已开放分类浏览、年代筛选、关键词搜索、条目详情、纯用户名注册登录、投稿与文字补充。评论、后台与正式内容尚未开放。

## 技术栈

- Next.js 16（App Router）+ React 19 + TypeScript
- Tailwind CSS 4（`@tailwindcss/turbopack`）
- PostgreSQL + Drizzle ORM / drizzle-kit
- postgres.js 连接池
- 自研服务端会话（scrypt + HttpOnly Cookie）
- 阿里云 OSS 固定地址（`ali-oss`），对象在 `items/` 前缀，服务器不保留本地副本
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

   按实际情况修改 `DATABASE_URL` 与 `OSS_*`。`OSS_PUBLIC_BASE_URL` 是图片固定地址前缀，当前为 bucket 地址，后续可替换为 CDN。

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
| `/item/[id]` | 条目详情、主介绍、补充时间线、补充表单 |
| `/register` | 纯用户名注册 |
| `/login` | 纯用户名登录 |
| `/submit` | 登录后投稿 |

所有页面均在 375 / 768 / 1024 / 1440 宽度验收，无横向滚动。

## 接口

业务接口统一挂载在 `/api/v1/**`。

| 接口 | 说明 |
| --- | --- |
| `GET /api/v1/health` | 数据库连通性检查 |
| `GET /api/v1/items` | 条目列表与搜索，支持 `keyword` / `category` / `decade` / `page` / `pageSize` |
| `POST /api/v1/items` | 登录后投稿，`multipart/form-data` |
| `GET /api/v1/items/[id]` | 条目详情，含别名、标签与补充 |
| `POST /api/v1/items/[id]/supplements` | 登录后提交文字补充 |
| `POST /api/v1/auth/register` | 纯用户名注册，成功后建立会话 |
| `POST /api/v1/auth/login` | 纯用户名登录 |
| `POST /api/v1/auth/logout` | 退出登录 |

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
| `pnpm db:seed:demo` | 幂等写入 M2 演示条目 |

## 目录结构

```text
app/                 Next.js 页面与 Route Handler
  api/v1/auth/       注册、登录、退出
  api/v1/items/      列表、详情、投稿、补充
  category/[category]/ 分类页
  item/[id]/         详情页
  login/ register/   账号页
  submit/            投稿页
  search/            搜索页
components/          共享 UI 组件
db/
  schema.ts          Drizzle 数据模型
  index.ts           数据库连接
  seed.ts            基础标签种子
  seed-demo.ts       M2 演示条目种子
drizzle/             迁移文件
lib/
  auth/              密码、会话、CSRF 与表单响应
  categories.ts      分类与年代常量
  items.ts           条目查询层
  rate-limit.ts      基础内存限流
  storage.ts         OSS 上传与固定地址
  env.ts             环境变量校验
  api/response.ts    统一响应结构
```

OSS 配置项：

| 变量 | 说明 |
| --- | --- |
| `OSS_REGION` | bucket 实际区域，例如 `oss-rg-china-mainland` |
| `OSS_ENDPOINT` | 可选，显式指定 OSS Endpoint |
| `OSS_BUCKET` | bucket 名称 |
| `OSS_ACCESS_KEY_ID` / `OSS_ACCESS_KEY_SECRET` | 只写入本地 `.env`，不要提交 |
| `OSS_PUBLIC_BASE_URL` | 图片固定地址前缀，当前为 bucket 地址，可替换为 CDN |

目标桶策略仅允许匿名读取 `items/*`：

```json
{
  "Version": "1",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": ["*"],
      "Action": ["oss:GetObject"],
      "Resource": ["acs:oss:*:*:xiaoshihoux/items/*"]
    }
  ]
}
```

当前 bucket 开启 BlockPublicAccess，写入该策略会返回 `AccessDenied: Put public bucket policy is not allowed`。需先关闭 BlockPublicAccess（仅配合该范围策略）或改走 CDN，不能整桶设为 public-read。

## 数据模型

用户、会话、物品、物品别名、物品图片、标签、物品标签、补充、评论、评论图片，共 10 张表。

- 分类固定四类：`used` / `play` / `eat` / `watch`
- 物品状态：`draft` / `published` / `offline`
- 内容状态：`visible` / `hidden` / `deleted`（评论与补充共用，软删除）
- 物品支持 `merged_into_id` 合并跳转、`comment_count` 冗余计数
- 评论表已预留，首版不做楼中楼，因此没有 `parent_id`
- `users.email` 为后续版本保留字段，当前可为空，不参与注册与登录

## 认证与安全

- 纯用户名 + 密码；密码使用 scrypt（N=16384, r=8, p=1）加随机盐哈希。
- 会话令牌随机生成，数据库只存 SHA-256；Cookie 为 HttpOnly + SameSite=Lax，生产环境 Secure，30 天过期。
- 写操作校验 Origin/Host，配合 SameSite=Lax 防御 CSRF。
- 登录、注册按 IP 限流 10 次/10 分钟；投稿 10 次/小时、补充 20 次/小时。
- 图片仅接受 jpg/png/webp，单张 ≤5MB；服务端上传 OSS，页面与接口返回固定地址，本地不落盘。
- `.env` 已被忽略，仓库只提交 `.env.example` 占位值。

## 已知限制

- 未提供邮箱、找回密码、邮箱验证、登录设备管理；`email` 仅保留字段。
- 限流为单进程内存实现，重启清零，多实例需换共享存储。
- CSRF 使用 Origin/Host + SameSite，未额外实现双提交 Token。
- 图片为 OSS 固定地址 + `items/*` 桶策略，未压缩、未生成缩略图、未做图片内容深度校验。
- 当前 BlockPublicAccess 拦截公共桶策略，匿名 GET 返回 403；固定地址需关闭 BlockPublicAccess 或改走 CDN 后才能访问。
- `template.jpg` 匿名 GET 为 403，对象 ACL 为 `default`，桶 ACL 为 `private`，无桶策略，不存在单对象公开例外。
- bucket 实际区域为 `oss-rg-china-mainland`，`.env` 已按实际区域配置。
- 重复条目只做名称/别名的完全匹配，未做模糊相似度提示。
- 投稿发布后直接可见，不做人工审核。
- 合并条目使用 `permanentRedirect`（308），语义等同 301 但状态码不同。
- 已关闭 Next.js Cache Components，改为请求时动态渲染，以保证 404 状态码正确。
- 字体使用系统字体栈；Docker 未实机验证，本地使用 Homebrew PostgreSQL 18。
- M3 基线已提交；OSS 固定地址改造已提交。
