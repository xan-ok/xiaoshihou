# 小时候 · 部署上线方案

> 版本：v1.0（2026-12-05）
> 目标：面向海外华人用户，服务器位于中国大陆以外；先跑通单机生产，规模起来后再拆分层、再评估回国。
> 原则：最少组件、可回滚、数据可迁移、费用可控。

## 0. 结论

首版推荐：

- **主域名**：`.com`，例如 `xiaoshihou.com`（需查可用性与商标）。
- **主机**：香港 2 核 4GB VPS 起步；新加坡作为备用/灾备区域。
- **形态**：单台 VPS + Docker Compose，跑 Next.js 应用、PostgreSQL、Caddy 反向代理。
- **图片**：迁移到香港/新加坡对象存储 + CDN；保留本地只读回退 30 天。
- **备份**：每日 `pg_dump` 加密上传对象存储，保留 7 日 + 4 周 + 6 月；每月做一次恢复演练。
- **监控**：UptimeRobot/Healthchecks.io + Netdata + 云厂商告警；先保证「站点挂了、磁盘满了、备份失败了」能通知到人。
- **费用**：首版约 **US$15–80/月**（不含人工与法律费用）；增长期约 **US$80–340/月**。

香港服务器属于中国大陆以外机房，当前不需要 ICP 备案；一旦使用中国大陆机房或中国大陆 CDN 节点，才进入备案与许可流程。详见第 14 节。

## 1. 架构

### 1.1 首版（单机）

```text
用户浏览器
   │  HTTPS
   ▼
Cloudflare DNS / 可选代理
   │
   ▼
Caddy（80/443，自动证书，安全响应头，访问日志）
   │ 反向代理 127.0.0.1:3000
   ▼
Next.js 应用容器（Node 24，非 root 用户）
   │            │
   │            └── 本地卷 /data/uploads（迁移期只读回退）
   ▼
PostgreSQL 18 容器（仅内网，不暴露公网）
   │
   └── 每日 pg_dump ──► 加密 ──► 对象存储（异地/版本化）

图片正式链路：
上传 ──► 对象存储（香港/新加坡）──► CDN 域名 img.example.com
```

### 1.2 增长期（可演进）

```text
Cloudflare / 云负载均衡
   │
   ├── app-1（2C4G）
   └── app-2（2C4G）
          │
          ├── 托管 PostgreSQL（主从/自动备份）
          └── 对象存储 + CDN
```

演进触发条件：

- 单机 CPU 持续 > 60%，或 P95 响应 > 1s。
- 日活 > 2,000，或图片月流量 > 500GB。
- 需要零停机发布。
- 需要把数据库与应用故障域分开。

## 2. 域名注册与命名

### 2.1 命名原则

- 短、可拼写、可口头传播；优先拼音 `xiaoshihou`。
- 优先 `.com`；海外华人识别成本最低，后续回国备案也最通用。
- 不使用连字符、数字、容易混淆的字母组合。
- 不把「官方」「正版」「中国」等词放进域名，避免误导。
- 域名、站名、Logo 同步做商标初查，避免上线后被迫改名。

### 2.2 候选域名

按优先级检查可用性：

| 优先级 | 域名 | 说明 |
| --- | --- | --- |
| 1 | `xiaoshihou.com` | 首选，品牌一致 |
| 2 | `xiaoshihou.net` | 备选 |
| 3 | `xiaoshihou.org` | 备选，偏档案/公益气质 |
| 4 | `oldchildhood.com` | 英文语义备选 |
| 5 | `memoryarchive.cn` | 仅作为防御性注册，不建议首版主域 |

不建议首版用 `.cn` 作为主域：注册实名、后续备案、境外解析都更复杂。可在品牌稳定后 defensive 注册。

### 2.3 注册与安全设置

- 注册商：Porkbun、Namecheap、Cloudflare Registrar（按当时是否支持新注册）；`.cn` 用阿里云/腾讯云。
- 费用：`.com` 约 US$10–15/年；`.cn` 约 ¥30–60/年。以注册商实时价格为准。
- 以上域名为命名建议，未实际查询可用性；注册前请逐一检查，并做商标初查。
- 必做：
  - 开启自动续费。
  - 开启注册商账号 2FA。
  - 开启 Registrar Lock / Transfer Lock。
  - 开启 WHOIS 隐私保护（如注册商支持）。
  - 开启 DNSSEC。
  - 授权码（Auth Code）离线保存。
  - 域名注册人名称与未来运营主体、云账号实名保持一致；回国备案时这一点很关键。
- 商标初查：
  - 中国国家知识产权局（CNIPA）、香港知识产权署、USPTO、EUIPO。
  - 重点类别：第 41 类（在线出版/娱乐）、第 42 类（网站/软件服务）、第 35 类（广告/商业，若后续商业化）。
  - 只做初查，不替代代理机构检索。

## 3. DNS

推荐 Cloudflare 免费版托管 DNS（只做 DNS 也可以，不必开代理）。

### 3.1 记录表

| 类型 | 名称 | 值 | 代理 | TTL | 用途 |
| --- | --- | --- | --- | --- | --- |
| A | `@` | 主机 IPv4 | 可开 | 300 | 主站 |
| AAAA | `@` | 主机 IPv6（如有） | 可开 | 300 | 主站 |
| CNAME | `www` | `@` | 可开 | 300 | www 跳转 |
| CNAME | `img` | 对象存储/CDN 提供的域名 | 视方案 | 300 | 图片 CDN |
| CAA | `@` | `0 issue "letsencrypt.org"` | — | 3600 | 限制证书签发 |
| TXT | `@` | `v=spf1 ... ~all` | — | 3600 | 仅当启用发信 |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:...` | — | 3600 | 仅当启用发信 |
| MX | `@` | Cloudflare Email Routing 提供 | — | 3600 | 仅当启用邮箱路由 |

注意：如果开启 Cloudflare 代理或使用 Cloudflare 的 Universal SSL，CAA 还需要允许 Cloudflare 使用的 CA（以 Cloudflare 文档为准），否则可能签发失败。最稳妥的做法是先不设 CAA，确认证书链稳定后再收紧。

### 3.2 邮箱

首版没有站内发信功能，但需要一个可用的 `hello@xiaoshihou.com`：

- 推荐 Cloudflare Email Routing：免费，把 `hello@domain` 转发到运营者常用邮箱。
- 或 Zoho Mail 免费版 / Google Workspace（US$6/用户/月起）。
- 如果未来要发注册验证、找回密码、侵权通知，再补 SPF、DKIM、DMARC，并使用独立子域 `mail.example.com` 发信，避免影响主域信誉。

### 3.3 切换与 TTL

- 上线前 24 小时把 TTL 降到 300 秒。
- 切换完成后保持 300 秒至少 48 小时，再调回 3600 秒。
- 保留旧解析记录截图，回滚时直接恢复。

## 4. 主机选型

### 4.1 香港 vs 新加坡

| 维度 | 香港 | 新加坡 |
| --- | --- | --- |
| 中国大陆延迟 | 较低，华南 20–60ms | 较高，50–100ms |
| 东南亚延迟 | 低 | 低 |
| 欧美延迟 | 较高 | 较高 |
| 法律环境 | 香港 PDPO；普通法 | 新加坡 PDPA；普通法 |
| 供应商 | 阿里云、腾讯云、AWS、Vultr 等 | AWS、DigitalOcean、Vultr、Linode、阿里云等 |
| 适合 | 大陆周边华人、港台澳、东南亚北部 | 东南亚、全球分布更均衡 |
| 风险 | 跨境访问稳定性、供应商合规审查 | 距离大陆稍远 |

**建议**：香港主站，新加坡做对象存储异地备份或灾备。若目标用户主要在欧洲/北美，直接选新加坡或美西，香港只做备用。

### 4.2 可选供应商与参考成本

以下为量级参考，均为按需/月付、不含税、不含超额流量，实际以官网为准。

| 类型 | 选项 | 区域 | 参考成本 | 备注 |
| --- | --- | --- | --- | --- |
| VPS | Vultr Cloud Compute | 香港/新加坡 | US$6–24/月（1–4GB） | 按小时计费，开通快 |
| VPS | DigitalOcean Droplet | 新加坡 | US$6–24/月（1–4GB） | 生态简单，文档好 |
| VPS | Linode/Akamai | 新加坡 | US$5–24/月（1–4GB） | 稳定，控制台简洁 |
| VPS | AWS Lightsail | 新加坡 | US$5–48/月（0.5–8GB） | 流量包清晰；香港需 EC2 |
| VPS | 阿里云 ECS | 香港/新加坡 | 约 US$20–80/月（2C4G） | 与 OSS/CDN 同生态 |
| VPS | 腾讯云 CVM / Lighthouse | 香港/新加坡 | 约 US$5–40/月 | 轻量套餐便宜，注意带宽 |
| 托管 PostgreSQL | Supabase | 新加坡 | US$0–25/月起 | 免费额度适合早期 |
| 托管 PostgreSQL | Neon | 新加坡 | 约 US$0–19/月起 | Serverless，按用量 |
| 托管 PostgreSQL | DigitalOcean Managed PG | 新加坡 | US$15/月起 | 运维简单 |
| 托管 PostgreSQL | AWS RDS | 新加坡 | 约 US$15–40/月起 | 生态完整，成本较高 |
| 对象存储 | Cloudflare R2 | 全球 | US$0.015/GB/月，出站免费 | 图片 CDN 成本友好 |
| 对象存储 | Backblaze B2 | 全球 | 约 US$6/TB/月 | 便宜，适合备份 |
| 对象存储 | 阿里云 OSS | 香港 | 约 US$0.02/GB/月 + 流量 | 用户已有 key/bucket 时优先 |
| 对象存储 | AWS S3 | 新加坡 | 约 US$0.023/GB/月 + 流量 | 生态成熟，流量贵 |
| CDN | Cloudflare | 全球 | Free / Pro US$20/月 | 免费版够首版 |
| CDN | Bunny CDN | 全球 | 约 US$1/TB 起 | 便宜，配置简单 |
| CDN | 阿里云 CDN | 香港/全球 | 按流量计费 | 与 OSS 同生态 |
| 监控 | UptimeRobot | 全球 | 免费–US$7/月 | 外部探活 |
| 监控 | Healthchecks.io | 全球 | 免费–US$5/月 | 备份/定时任务心跳 |
| 监控 | Netdata / Grafana Cloud | 单机/云 | 免费–US$20/月 | 主机与数据库指标 |
| 邮箱 | Cloudflare Email Routing | 全球 | 免费 | 收信转发 |
| TLS | Let's Encrypt / Cloudflare | 全球 | 免费 | Caddy 自动续期 |

### 4.3 规格建议

| 阶段 | 规格 | 说明 |
| --- | --- | --- |
| 内测/软上线 | 2 vCPU / 4GB / 80GB SSD | 应用 + DB 同机，日活 < 500 |
| 公测 | 4 vCPU / 8GB / 160GB SSD | 应用 + DB 同机，日活 < 2,000 |
| 增长期 | 2 台 2C4G 应用 + 托管 PG | 应用无状态，DB 独立 |
| 图片 | 对象存储 + CDN | 不占主机磁盘与带宽 |

磁盘至少预留 40% 空闲；图片迁移到对象存储后，主机磁盘主要给系统、日志、数据库。

## 5. 服务器初始化

以 Ubuntu 24.04 LTS 为例。所有命令用有 sudo 权限的部署用户执行，不要日常使用 root。

### 5.1 基础安全

```bash
# 创建部署用户
adduser deploy
usermod -aG sudo deploy

# 复制 SSH 公钥
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy/

# SSH 加固（确认新用户能登录后再改）
sudo sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl reload ssh

# 防火墙
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# 自动更新与时间同步
sudo apt update && sudo apt upgrade -y
sudo apt install -y fail2ban unattended-upgrades chrony rclone age curl ca-certificates
sudo timedatectl set-timezone Asia/Hong_Kong
```

### 5.2 交换空间与内核参数

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 5.3 Docker

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker deploy
# 重新登录后生效
docker version
docker compose version
```

### 5.4 目录

```bash
sudo mkdir -p /srv/xiaoshihou /data/uploads
sudo chown -R deploy:deploy /srv/xiaoshihou /data/uploads
```

## 6. 应用部署

### 6.1 当前仓库的部署缺口

- 仓库没有生产 `Dockerfile`，只有开发用 `docker-compose.yml`（仅数据库）。
- `next.config.ts` 没有 `output: "standalone"`。
- 图片仍写本地 `storage/uploads`；`STORAGE_DRIVER` 只支持 `local`。
- 限流是单进程内存实现，多实例部署会失效。
- 没有自动迁移；迁移需要单独执行。

上线前需要在代码仓库补 Dockerfile、生产 compose、Caddyfile、迁移任务。本方案给出参考，不在本次文档任务中改代码。

### 6.2 参考 Dockerfile

推荐使用 Next.js standalone 输出。上线前在 `next.config.ts` 增加：

```ts
const nextConfig: NextConfig = {
  output: "standalone",
  // ...existing config
};
```

参考 Dockerfile：

```dockerfile
FROM node:24-bookworm-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable && corepack prepare pnpm@12.26.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM node:24-bookworm-slim AS runner
ENV NODE_ENV=production
WORKDIR /app
RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
```

注意：

- 生产使用 Node 24 LTS，不要用本机的 Node 27 alpha。
- `sharp` 需要在构建阶段安装；standalone 会追踪依赖。若运行时报 `sharp` 缺失，执行 `pnpm add sharp` 并在 runner 阶段显式复制。
- 镜像以 Git SHA 打标签，例如 `ghcr.io/xan-ok/xiaoshihou:sha-abc1234`，不要只用 `latest`。
- 必须补 `.dockerignore`，至少排除 `node_modules`、`.next`、`.env*`、`storage/`、`.git/`，避免把密钥、上传图片、历史记录打进镜像。

### 6.3 生产 compose 参考

```yaml
services:
  app:
    image: ghcr.io/xan-ok/xiaoshihou:${IMAGE_TAG:?set IMAGE_TAG}
    env_file: .env.production
    volumes:
      - /data/uploads:/data/uploads
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    healthcheck:
      test:
        [
          "CMD",
          "node",
          "-e",
          "fetch('http://127.0.0.1:3000/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))",
        ]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 60s

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - pgdata:/var/lib/postgresql/data
    restart: unless-stopped
    healthcheck:
      test:
        [
          "CMD-SHELL",
          "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}",
        ]
      interval: 5s
      timeout: 5s
      retries: 10

  caddy:
    image: caddy:2-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
      - caddy_config:/config
    depends_on:
      - app
    restart: unless-stopped

  # 仅用于迁移的一次性任务，不常驻
  migrate:
    image: ghcr.io/xan-ok/xiaoshihou-migrate:${IMAGE_TAG:?set IMAGE_TAG}
    profiles: ["tools"]
    env_file: .env.production
    depends_on:
      db:
        condition: service_healthy
    command: ["pnpm", "db:migrate"]

volumes:
  pgdata:
  caddy_data:
  caddy_config:
```

要点：

- 数据库不映射公网端口。
- `app` 只在内网被 Caddy 访问。
- `.env.production` 权限 600，不进入 Git。
- 如使用 Cloudflare 代理，Caddy 需要正确信任代理并覆盖 `X-Forwarded-For`，否则限流可被伪造 IP 绕过。
- `migrate` 不能复用 standalone 运行时镜像：standalone 不包含 `drizzle-kit` 与迁移源文件。需要单独构建 migration 镜像（包含 devDependencies、`drizzle/`、`drizzle.config.ts`），或在 CI 里执行迁移。禁止让应用容器启动时自动迁移。

### 6.4 环境变量

```dotenv
NODE_ENV=production
DATABASE_URL=postgres://xiaoshihou:<强密码>@db:5432/xiaoshihou
POSTGRES_USER=xiaoshihou
POSTGRES_PASSWORD=<强密码>
POSTGRES_DB=xiaoshihou

STORAGE_DRIVER=local
UPLOAD_DIR=/data/uploads

# 备份加密公钥（私钥离线保存，不要放在服务器）
AGE_PUBLIC_KEY=age1...

# 对象存储接入后启用（需要代码支持）
# OSS_ENDPOINT=https://oss-cn-hongkong.aliyuncs.com
# OSS_BUCKET=xiaoshihou-prod
# OSS_ACCESS_KEY_ID=...
# OSS_ACCESS_KEY_SECRET=...
# PUBLIC_IMAGE_BASE_URL=https://img.example.com
```

注意：

- 当前代码只支持 `STORAGE_DRIVER=local`；OSS 需要先实现驱动。
- 没有独立的 `SESSION_SECRET`，会话安全依赖随机令牌与数据库哈希；不要自行添加弱密钥方案。
- 不要在生产开启 `NODE_ENV=development` 或暴露调试接口。
- `DATABASE_URL` 中的密码如含 `@`、`:`、`/` 等字符，需要做 URL 编码；`.env.production` 中带空格或特殊字符的值要加引号。

### 6.5 Caddyfile 参考

```caddy
{
  email admin@example.com
}

example.com, www.example.com {
  encode zstd gzip

  header {
    Strict-Transport-Security "max-age=31536000; includeSubDomains"
    X-Content-Type-Options "nosniff"
    X-Frame-Options "DENY"
    Referrer-Policy "strict-origin-when-cross-origin"
    Permissions-Policy "camera=(), microphone=(), geolocation=()"
    -Server
  }

  # 如后台需要更强保护，可在这里加 Cloudflare Access 或 IP 白名单
  reverse_proxy app:3000 {
    header_up Host {host}
    header_up X-Real-IP {remote_host}
    header_up X-Forwarded-For {remote_host}
  }

  log {
    output file /data/access.log {
      roll_size 50MiB
      roll_keep 10
    }
    format json
  }
}
```

如果使用 Cloudflare 代理：

- 源站防火墙只允许 Cloudflare IP 段访问 80/443，或使用 Cloudflare Tunnel。
- Caddy 需配置 `trusted_proxies`，并把 `X-Forwarded-For` 设为 `CF-Connecting-IP`，不要直接信任客户端传入的 `X-Forwarded-For`。
- Cloudflare IP 段会变化，需定期更新。

### 6.6 HTTPS

- Caddy 自动申请和续期 Let's Encrypt 证书。
- 如果开启 Cloudflare 代理，Let's Encrypt HTTP-01 可能受代理影响；可改用 Cloudflare Origin Certificate（配合 Full strict）或 Caddy DNS-01 插件。
- Cloudflare 代理模式选择 **Full (strict)**，不要用 Flexible。
- 开启 Always Use HTTPS、Automatic HTTPS Rewrites、TLS 1.2 最低版本。
- 上线前用 SSL Labs 或 `curl -I` 检查证书链与 HSTS。
- HSTS 先使用 `max-age=31536000; includeSubDomains`；确认所有子域都能 HTTPS 后再考虑 `preload`，否则一旦加错很难回退。
- 不要把源站 IP 直接暴露在公网；如必须，限制 80/443 仅 Cloudflare 访问。

## 7. CDN 与图片

### 7.1 分工

| 内容 | 方案 |
| --- | --- |
| HTML / API | Caddy 直出，Cloudflare 只做 DNS 或轻量代理，不缓存 HTML |
| Next.js 静态资源 `/_next/static/*` | Cloudflare 缓存，长缓存 |
| 用户上传图片 | 对象存储 + CDN 域名 `img.example.com` |
| 管理后台 `/admin/*` | 不缓存；建议 Cloudflare Access 或 IP 白名单 |

### 7.2 缓存规则

- `/api/*`：`Cache-Control: no-store`，不缓存。
- `/_next/static/*`：`public, max-age=31536000, immutable`。
- 图片：`public, max-age=31536000, immutable`（文件名含 UUID，内容不变）。
- HTML：不缓存或短缓存；避免登录态页面被 CDN 缓存。

### 7.3 图片安全

- 只允许 jpg/png/webp；当前代码已限制 5MB。
- 上传时用 sharp 重新编码，剥离 EXIF/GPS；当前已实现。
- 禁止 SVG、HTML、JS 伪装成图片。
- 对象存储设置 `Content-Disposition: inline`、`X-Content-Type-Options: nosniff`。
- 关闭 bucket 目录列表；开启版本控制；开启访问日志（如成本可接受）。
- 不建议直接公开 bucket；优先私有 bucket + CDN 回源鉴权。
- 如必须公开 bucket，至少加 Referer 防盗链、带宽告警和费用上限。

## 8. 对象存储迁移

### 8.1 选型

| 方案 | 优点 | 注意 |
| --- | --- | --- |
| 阿里云 OSS 香港 + 阿里云 CDN | 用户已有 key/bucket；同生态；香港区域 | 确认 bucket 不在中国大陆；CDN 若用大陆节点会触发备案 |
| Cloudflare R2 + Cloudflare CDN | 出站免费；配置简单；全球 | 自定义域名需在 Cloudflare；大文件/高频请求注意限额 |
| AWS S3 新加坡 + CloudFront | 生态成熟 | 流量成本较高 |
| Backblaze B2 + Cloudflare | 存储便宜 | 适合备份，前台图片需配合 CDN |

**建议**：已有阿里云 OSS key/bucket 就优先 OSS 香港；否则用 Cloudflare R2，成本更可控。

### 8.2 Bucket 设计

```text
bucket/
  items/                 条目主图与附属图
  avatars/               用户头像
  comments/YYYY/MM/      评论图片
  supplements/YYYY/MM/   补充图片
  posts/YYYY/MM/         广场帖子图片
```

数据库存相对 key（如 `items/legacy-01.jpg`），不要存完整 URL。当前代码已经是相对 key，迁移时不需要批量改库。

### 8.3 迁移步骤

1. **冻结写入窗口**：选择低峰期，暂停上传 10–30 分钟；或接受迁移期间少量新图继续写本地，最后补一次增量。
2. **本地存量脱敏**：先运行 `pnpm storage:strip-exif`，确保历史图片不含 EXIF/GPS。
3. **上传到对象存储**：

   ```bash
   # 以 rclone + S3 兼容接口为例
   rclone copy storage/uploads oss:xiaoshihou-prod \
     --checksum --progress --transfers 8
   ```

4. **校验**：

   ```bash
   rclone check storage/uploads oss:xiaoshihou-prod --checksum
   ```

5. **切换读地址**：修改 `publicImageUrl()`，返回 `https://img.example.com/{key}`；或增加 `PUBLIC_IMAGE_BASE_URL` 环境变量。
6. **双读回退**：保留 `/api/v1/uploads/**` 30 天，对象存储 404 时回退本地文件；确认无缺失后关闭。
7. **切换写入**：实现 OSS `StorageDriver`，设置 `STORAGE_DRIVER=oss`；新上传直接写对象存储。
8. **观察 7 天**：检查 404、图片加载、CDN 命中率、费用。
9. **清理**：对象存储版本化保留 30 天；本地文件保留 30 天后归档到冷存储或删除。

### 8.4 回滚

- 代码回滚到本地驱动，`STORAGE_DRIVER=local`。
- 本地文件在 30 天内保持可读。
- 迁移期间新上传若只写对象存储，回滚前需把新文件反向同步回本地。

### 8.5 对象存储备份

- 开启 bucket 版本控制。
- 开启跨区域复制：香港 → 新加坡，或 R2 → B2。
- 生命周期：未完成的分片上传 7 天清理；历史版本保留 30–90 天。
- 每月抽查 10 个随机 key，确认可下载且内容正确。

## 9. PostgreSQL 备份与恢复

### 9.1 目标

| 指标 | 首版目标 | 增长期目标 |
| --- | --- | --- |
| RPO（最多丢多少数据） | 24 小时 | 5 分钟 |
| RTO（多久恢复） | 2 小时 | 30 分钟 |
| 保留 | 7 日 + 4 周 + 6 月 | 同上 + WAL 归档 |

### 9.2 备份分层

1. **每日全量逻辑备份**：`pg_dump -Fc`，加密后上传对象存储。
2. **保留策略**：对象存储按 7 日 + 4 周 + 6 月设置生命周期/版本保留。
3. **每月恢复演练**：在隔离数据库恢复并校验关键表。
4. **增长期 PITR**：pgBackRest 或云托管 PostgreSQL 的连续备份/WAL 归档。
5. **对象存储版本化 + Object Lock**：防止误删与勒索。

### 9.3 备份脚本参考

```bash
#!/usr/bin/env bash
set -euo pipefail

cd /srv/xiaoshihou
set -a
. ./.env.production
set +a

STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="/srv/xiaoshihou/backups"
mkdir -p "$BACKUP_DIR"

# 1. 逻辑备份（通过 compose 服务名 db，不依赖容器名）
docker compose exec -T db pg_dump \
  -U "$POSTGRES_USER" \
  -d "$POSTGRES_DB" \
  -Fc \
  > "$BACKUP_DIR/xiaoshihou-$STAMP.dump"

# 2. 加密（age 公钥）
age -r "$AGE_PUBLIC_KEY" \
  -o "$BACKUP_DIR/xiaoshihou-$STAMP.dump.age" \
  "$BACKUP_DIR/xiaoshihou-$STAMP.dump"
rm -f "$BACKUP_DIR/xiaoshihou-$STAMP.dump"

# 3. 上传对象存储
rclone copy "$BACKUP_DIR/xiaoshihou-$STAMP.dump.age" \
  remote:xiaoshihou-backups/postgres/

# 4. 本地保留 7 天
find "$BACKUP_DIR" -name '*.dump.age' -mtime +7 -delete

# 5. 心跳（Healthchecks.io）
curl -fsS -m 10 --retry 3 "https://hc-ping.com/<uuid>" >/dev/null
```

cron：

```cron
0 3 * * * /srv/xiaoshihou/scripts/backup-db.sh >> /var/log/xiaoshihou-backup.log 2>&1
```

注意：

- 先执行 `rclone config` 配置 `remote`，并确认 deploy 用户能读写备份 bucket。
- 备份密码、age 私钥、对象存储密钥分开保存，不放在同一台机器。
- 备份文件必须加密；数据库里有用户名、IP、UA、生日等个人信息。
- 对象存储开启版本控制，防止备份被覆盖。
- 备份失败必须告警；Healthchecks.io 没收到心跳就通知。

### 9.4 恢复步骤

```bash
cd /srv/xiaoshihou

# 1. 在数据库容器内创建空库（不要在生产库上操作）
docker compose exec -T db dropdb -U postgres --if-exists xiaoshihou_restore
docker compose exec -T db createdb -U postgres xiaoshihou_restore

# 2. 解密并恢复（管道，不落盘明文）
age -d -i /secure/age.key xiaoshihou-20261205.dump.age \
  | docker compose exec -T db pg_restore -U postgres -d xiaoshihou_restore \
      --clean --if-exists --no-owner

# 3. 校验
docker compose exec -T db psql -U postgres -d xiaoshihou_restore -c "
  select 'users' as t, count(*) from users
  union all select 'items', count(*) from items
  union all select 'comments', count(*) from comments
  union all select 'posts', count(*) from posts;
"
```

如果要在独立机器上恢复，先在恢复机安装 `postgresql-client` 与 `age`，再按同样顺序执行。

恢复演练检查：

- 表数量与行数合理。
- 管理员账号可登录。
- 条目详情、评论、广场帖子可读。
- 图片 key 能对应到对象存储文件。
- 记录恢复耗时，更新 RTO。

### 9.5 迁移前快照

每次执行 `pnpm db:migrate` 前：

1. 手动触发一次 `pg_dump`。
2. 确认备份上传成功。
3. 再跑迁移。
4. 迁移失败时，优先回滚应用镜像；不要盲目回滚数据库。

## 10. 日志与监控

### 10.1 日志

| 来源 | 内容 | 保留 | 处理 |
| --- | --- | --- | --- |
| Caddy access log | IP、时间、方法、URL、状态码、UA、耗时 | 30 天 | JSON 文件 + logrotate |
| 应用 stdout/stderr | 启动、错误、异常 | 30 天 | Docker json-file 限制 + 采集 |
| PostgreSQL | 慢查询、错误 | 14 天 | 开启 `log_min_duration_statement=500ms` |
| 备份日志 | 成功/失败、大小、耗时 | 90 天 | 本地 + 心跳 |
| 管理操作 | 登录、改密、删除、隐藏 | 建议 180 天 | 当前无审计表，需补 |

建议：

- Docker 日志限制：

  ```yaml
  logging:
    driver: json-file
    options:
      max-size: "50m"
      max-file: "5"
  ```

- 使用 Vector / Promtail 把日志送到 Better Stack、Logtail 或自建 Loki；首版也可以先只保留本地文件 + 告警。
- 不要记录密码、Cookie、会话令牌、完整请求体。
- 后台管理操作当前没有审计日志，属于合规与追责缺口，见风险清单。

### 10.2 监控栈（首版）

| 能力 | 工具 | 成本 |
| --- | --- | --- |
| 外部探活 | UptimeRobot（1 分钟，多个地区） | 免费 |
| 备份/定时任务心跳 | Healthchecks.io | 免费 |
| 主机指标 | Netdata（CPU、内存、磁盘、网络） | 免费 |
| 数据库指标 | Netdata PostgreSQL 插件或 postgres_exporter | 免费 |
| 日志 | Better Stack / Logtail 免费额度 | 免费–US$10/月 |
| 云厂商告警 | 阿里云/腾讯云/AWS 自带 | 按量 |

### 10.3 告警规则

| 告警 | 阈值 | 级别 | 动作 |
| --- | --- | --- | --- |
| 站点不可用 | 连续 2 次探活失败 | P1 | 立即排查 Caddy/应用/DB |
| 健康检查失败 | `/api/v1/health` 非 200 持续 2 分钟 | P1 | 查 DB 连接与应用日志 |
| 5xx 比例 | > 1% 持续 5 分钟 | P1 | 查应用错误与 DB |
| P95 延迟 | > 1s 持续 10 分钟 | P2 | 查慢查询、CPU、带宽 |
| 磁盘使用率 | > 80% 警告，> 90% 严重 | P1/P2 | 清理日志/备份，扩容 |
| 内存使用率 | > 90% 持续 10 分钟 | P2 | 查泄漏，重启应用 |
| DB 连接数 | > 80% `max_connections` | P2 | 查连接泄漏，调池 |
| 备份失败 | 当日无成功心跳 | P1 | 手动备份并排查 |
| TLS 证书 | 剩余 < 14 天 | P2 | 检查 Caddy 续期 |
| 对象存储错误 | 4xx/5xx > 5% 持续 10 分钟 | P2 | 查 bucket/CDN/密钥 |
| 管理员登录失败 | > 10 次/10 分钟 | P2 | 检查暴力破解，临时封 IP |
| 上传失败 | > 5 次/10 分钟 | P2 | 查磁盘/对象存储/权限 |

### 10.4 值班与通知

- 通知渠道：邮件 + Telegram/飞书机器人；至少两个人能收到。
- 告警必须带：环境、主机、服务、指标、当前值、阈值、最近一次变更、runbook 链接。
- 每周检查一次告警噪音；能自动恢复的不要半夜叫人。
- 上线后 24 小时保持高频观察；第一周每天看一次错误日志与备份结果。

## 11. 发布与回滚

### 11.1 分支与版本

- `main` 保护：合并前必须通过 lint、typecheck、build。
- 发布打 tag：`v2026.12.05.1`。
- 镜像标签使用 Git SHA，例如 `sha-abc1234`；同时打版本 tag，便于回滚。
- 数据库迁移文件随代码提交，禁止手工改生产库结构。

### 11.2 发布前检查

- [ ] CI 通过：`pnpm lint`、`pnpm typecheck`、`pnpm build`。
- [ ] 已生成并审查迁移 SQL。
- [ ] 已完成一次生产数据库备份。
- [ ] 已确认本次发布没有破坏性迁移。
- [ ] 已准备回滚镜像 tag。
- [ ] 已通知相关人发布时间。

### 11.3 发布步骤

先在 CI 或本地构建并推送镜像（示例）：

```bash
echo "$GHCR_TOKEN" | docker login ghcr.io -u <username> --password-stdin
docker buildx build --push \
  -t ghcr.io/xan-ok/xiaoshihou:sha-abc1234 \
  -t ghcr.io/xan-ok/xiaoshihou:v2026.12.05.1 .
```

然后在服务器执行：

```bash
# 1. 登录服务器
ssh deploy@<host>
cd /srv/xiaoshihou

# 2. 拉取新镜像
export IMAGE_TAG=sha-abc1234
docker compose pull app

# 3. 执行迁移（推荐使用独立 migration 镜像或 CI 任务）
docker compose --profile tools run --rm migrate pnpm db:migrate

# 4. 启动新版本
docker compose up -d app

# 5. 健康检查
curl -fsS https://example.com/api/v1/health

# 6. 冒烟测试
# 首页、搜索、条目详情、登录、投稿、评论、广场、后台、图片
```

迁移原则：

- 先加列/加表，再发布代码，最后在后续版本删旧列。
- 不在同一发布里做「删列 + 改代码」。
- 大表加索引使用 `CREATE INDEX CONCURRENTLY`（需要单独迁移脚本）。
- 迁移失败：应用回滚到上一镜像；数据库不自动回滚，按备份恢复。

### 11.4 回滚步骤

```bash
cd /srv/xiaoshihou
export IMAGE_TAG=sha-previous
docker compose pull app
docker compose up -d app
curl -fsS https://example.com/api/v1/health
```

回滚后：

- 检查错误日志与关键页面。
- 如果新版本已写入不兼容数据，评估是否需要恢复备份。
- 记录回滚原因、时间、影响范围。

### 11.5 零停机（增长期）

- 同一台机器跑 `app-blue` / `app-green` 两个容器。
- Caddy upstream 指向当前颜色；发布时启动另一颜色，健康检查通过后切流量。
- 数据库迁移仍按「向后兼容」原则。
- 多机时使用云负载均衡或 Caddy 多 upstream。

### 11.6 维护窗口

- 需要停机时，Caddy 返回 503 维护页，并设置 `Retry-After`。
- 提前在站内公告；维护时间尽量避开晚间高峰。
- 维护页不要暴露服务器信息。

## 12. 安全与滥用处理

### 12.1 密钥与账号

- `.env.production` 权限 600，属主 deploy；不进 Git、不进镜像。
- 数据库密码、对象存储密钥使用密码管理器保存；每 90 天轮换一次。
- 对象存储使用独立子账号，只授权指定 bucket，不给主账号密钥。
- GitHub、域名注册商、云厂商、服务器全部开启 2FA。
- 管理员密码 20 位以上随机；不与任何其他站点复用。
- 管理员账号只有一个，建议后续增加审计与第二管理员。

### 12.2 访问控制

- SSH 只允许密钥登录，禁止 root 登录。
- 可选：SSH 只允许固定 IP；或通过 Tailscale/WireGuard 访问。
- `/admin` 建议加 Cloudflare Access、VPN 或 IP 白名单。
- 数据库不暴露公网；只允许应用容器和内网访问。
- 对象存储密钥最小权限；备份 bucket 与应用 bucket 分开。

### 12.3 应用安全

- 生产必须 HTTPS；Cookie 生产环境 Secure。
- Caddy 增加 HSTS、`X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy`。
- 建议增加 CSP；注意 Next.js 内联脚本与现有样式，先报告模式观察再强制。
- 反向代理必须覆盖 `X-Forwarded-For`，避免限流被伪造。
- 保持依赖更新：每月 `pnpm outdated`、`pnpm audit`；关注 Next.js 安全公告。
- 上传只允许图片；服务端重新编码；禁止 SVG。
- 错误页不暴露堆栈、SQL、路径。

### 12.4 滥用与内容处置

- 云厂商 abuse 邮箱加入联系人；收到投诉 24 小时内响应。
- 建立 `abuse@domain` 或复用 `hello@xiaoshihou.com`。
- 对违法内容：先隐藏/删除，保留证据（截图、URL、时间、上传者 ID），必要时报告主管机关。
- 对 CSAM：立即删除、保留最小必要证据、按当地法律报告（美国可报 NCMEC；其他地区报当地警方）；不要自行传播。
- 对重复侵权：按[侵权流程](../legal/copyright-takedown.md)执行，记录次数。
- 对 DDoS/刷接口：Cloudflare 防护、限流、临时封 IP、关闭注册。
- 对垃圾注册：观察注册曲线；必要时加 CAPTCHA 或邀请码。

### 12.5 事件响应

1. **发现**：监控告警、用户举报、云厂商通知。
2. **遏制**：下线受影响服务、封禁账号、撤销密钥、切维护页。
3. **取证**：保留日志、镜像、数据库快照；记录时间线。
4. **修复**：打补丁、轮换密钥、恢复数据。
5. **通知**：涉及个人信息泄露时，按 GDPR 72 小时、PIPL 等要求通知监管与用户。
6. **复盘**：48 小时内出事故报告，更新 runbook。

## 13. 上线检查清单

### A. 法律与合规

- [x] 法律文本中的运营主体、联系邮箱、生效日期、适用法律、争议管辖已全部替换。
- [x] 用户协议、隐私政策、社区公约、侵权流程已发布到 `/terms`、`/privacy`、`/guidelines`、`/takedown`。
- [x] 页脚已提供四份法律文本入口；注册页已链接用户协议与隐私政策。
- [x] 注册页有「已阅读并同意用户协议与隐私政策」勾选，未勾选不能注册。
- [x] 注册页有「已满 14 周岁」声明。
- [ ] 隐私政策与数据库字段逐项核对，无多写、无漏写。
- [ ] Cookie 清单与实际一致；没有未披露的第三方脚本。
- [ ] 运营主体、域名注册人、云账号实名一致。
- [ ] 「小时候」商标初查完成，未发现明显冲突。
- [ ] 如面向美国用户，评估并注册 DMCA designated agent。
- [x] AI 生成配图已加标识或已替换。
- [ ] 跨境数据、未成年人、牌照问题已做律师复核。

### B. 域名与 DNS

- [ ] 域名已注册，自动续费、锁定、2FA、WHOIS 隐私已开启。
- [ ] DNS A/AAAA/CNAME 正确，`www` 正常跳转。
- [ ] DNSSEC 已开启。
- [ ] CAA 记录已设置。
- [ ] `hello@xiaoshihou.com` 可收信，转发规则测试通过。
- [ ] 如启用发信，SPF/DKIM/DMARC 已配置。

### C. 主机

- [ ] 系统已更新，自动安全更新已开启。
- [ ] 部署用户可 sudo，root 禁止 SSH 登录，密码登录关闭。
- [ ] UFW 只开放 22/80/443。
- [ ] fail2ban 运行正常。
- [ ] Docker 与 Compose 版本正常。
- [ ] 时区、NTP 正常。
- [ ] 磁盘、内存、swap 正常。
- [ ] `/data/uploads` 权限正确。

### D. 应用

- [ ] `.env.production` 权限 600，未进 Git。
- [ ] 数据库密码、对象存储密钥为强随机值。
- [ ] `NODE_ENV=production`。
- [ ] 迁移已执行，表结构与代码一致。
- [ ] 管理员密码已改为 20 位以上随机值。
- [ ] 健康检查 `/api/v1/health` 返回 200。
- [ ] 首页、搜索、分类、条目详情、登录、注册、投稿、评论、广场、个人中心、后台全部冒烟通过。
- [ ] 图片上传、读取、灯箱正常。
- [ ] 404、500、错误页正常。
- [ ] 安全响应头已生效。
- [ ] 反向代理正确传递 Host 与真实 IP。
- [ ] 限流生效；多实例部署时已换成共享限流。

### E. 图片与对象存储

- [ ] bucket 区域在香港/新加坡，不在中国大陆。
- [ ] bucket 私有或已配置 CDN 回源鉴权。
- [ ] CDN 域名 `img.example.com` 可访问，缓存命中正常。
- [ ] 存量图片已迁移并校验数量/校验和。
- [ ] 历史图片已剥离 EXIF。
- [ ] 上传只允许 jpg/png/webp，5MB 限制生效。
- [ ] 目录列表关闭，SVG/HTML 不可上传。
- [ ] bucket 版本控制、生命周期、跨区域复制已配置。

### F. 备份与恢复

- [ ] 每日备份 cron 已运行成功。
- [ ] 备份已加密并上传对象存储。
- [ ] 本地保留 7 天，异地保留 4 周 + 6 月。
- [ ] 已完成一次真实恢复演练，记录 RTO。
- [ ] 备份失败告警已测试。
- [ ] 迁移前快照流程已写入 runbook。

### G. 监控与日志

- [ ] UptimeRobot 1 分钟探活已配置。
- [ ] Healthchecks.io 备份心跳已配置。
- [ ] Netdata/云监控可看 CPU、内存、磁盘、DB 连接。
- [ ] 磁盘 80%/90% 告警已配置。
- [ ] 5xx、延迟、TLS 到期告警已配置。
- [ ] 日志保留 30 天，Docker 日志轮转已配置。
- [ ] 告警能通知到至少两个人。

### H. 内容与运营

- [ ] 110 条种子条目与 110 张封面已人工过一遍，无明显侵权/违规。
- [ ] 95 张 AI 生成封面已标识或替换（`cover_is_ai_generated` + 前台角标）；15 张早期封面无同源备份，需确认来源。
- [ ] 后台审核队列有人负责。
- [ ] 举报/反馈/侵权邮箱有人负责，SLA 已确定。
- [ ] 社区公约已发布，注册页/发帖页有入口。
- [ ] 三语界面（简中/繁中/英文）已抽检，语言切换与法律页可用。
- [ ] 地区筛选、反馈、站内信、分享卡片已抽检。
- [ ] 账号注销、内容删除、数据导出 runbook 已建立。
- [ ] 首个管理员账号交接完成，不依赖个人电脑。

### I. 发布与回滚

- [ ] 镜像 tag 已固定，未使用 `latest`。
- [ ] 回滚镜像可用。
- [ ] 回滚步骤已演练。
- [ ] 维护页可用。
- [ ] 发布通知与值班安排完成。

## 14. 后续回国备案需要提前预留的点

### 14.1 先厘清

- 香港机房属于中国大陆以外，当前不需要 ICP 备案。
- 一旦使用中国大陆机房、中国大陆 CDN 节点、或在中国大陆开展经营性互联网信息服务，才进入备案/许可流程。
- 备案主体、域名注册人、接入商、网站负责人需要一致；海外公司通常不能直接作为 ICP 备案主体，往往需要中国大陆子公司或合规接入方案。以接入商与主管部门要求为准。

### 14.2 法律与牌照

| 事项 | 何时需要 | 提前准备 |
| --- | --- | --- |
| ICP 备案（非经营性） | 使用中国大陆服务器/CDN | 中国大陆主体、域名实名、接入商、网站负责人、核验材料 |
| 公安联网备案 | ICP 备案后 30 天内 | 网站信息、负责人、安全制度 |
| 经营性 ICP 许可证 | 在线收费、会员、广告等经营性服务 | 公司资质、社保、场地、合规制度 |
| 网络文化经营许可证 | 在线文化产品/内容运营，按主管部门口径 | 内容类型、版权、审核制度 |
| 信息网络传播视听节目许可证 | 自建视频托管/点播 | **当前不做自建视频，只外链，避免触发** |
| 算法推荐备案 | 向中国大陆公众提供个性化推荐 | 推荐逻辑、数据、安全评估 |
| 等保 2.0 | 中国大陆运营的系统 | 定级、备案、测评、整改 |
| AIGC 标识 |  AI 生成内容面向中国大陆 | 显式/隐式标识、元数据、审核 |
| 未成年人模式 | 面向中国大陆未成年人 | 年龄识别、内容分级、监护人机制 |
| 数据出境 | 中国大陆数据传到境外 | 安全评估/标准合同/认证，视规模与数据类型 |

> 实质风险：如果运营主体是中国大陆个人/公司，但服务器和数据库在境外，可能同时触发 PIPL 域外适用、数据出境、内容管理与税务问题。回国前应先做主体与数据流设计，不要先买服务器再补合规。

### 14.3 技术预留

- **数据库**：只用标准 PostgreSQL，不依赖特定云厂商扩展；保留逻辑备份与迁移脚本。
- **对象存储**：使用 S3 兼容接口；图片 URL 走独立域名 `img.`，方便切换 CDN。
- **DNS**：TTL 可降到 300 秒；不要只用 Cloudflare 独占功能。
- **部署**：应用无状态；配置全部环境变量化；支持双地部署。
- **内容**：条目/补充/评论/帖子均有状态字段；后台可隐藏/删除；站内举报与后台处置已上线；仍缺处理通知、申诉工单与审核 SLA。
- **语言与地区**：三语路径、语言 Cookie、地区筛选已上线；新增语言/地区时需同步 `docs/i18n.md`、`lib/regions.ts` 与三语法律文本。
- **用户沟通**：反馈与管理员单向站内信已上线；无用户间私信，无邮件通知。
- **分享**：条目分享卡片在客户端 Canvas 生成，不经过服务端图片接口；分享链接带 UTM。
- **定位**：公益、非盈利；无支付、打赏、会员、广告或商品交易。
- **用户**：当前只有用户名，没有邮箱/手机；回国若需要实名，需要提前设计手机号/邮箱/实名校验，不要等上线后改表。
- **算法**：广场推荐公式已固定；如回国需算法备案，保留权重、数据来源、日志与说明文档。
- **AI**：AI 配图保留生成记录、提示词、模型与授权信息；方便加标识或替换。
- **审计**：补管理操作审计表；回国后内容处置需要可追溯。
- **数据导出**：保留用户数据导出与删除能力；PIPL/GDPR 都会用到。
- **未成年人**：预留年龄声明、监护人联系、未成年人模式开关。

### 14.4 运营预留

- 提前注册中国大陆主体或找到合规接入主体。
- 保留域名实名认证材料、营业执照、法人身份证明、网站负责人材料。
- 建立内容审核制度、值班表、应急联系人。
- 建立版权来源台账：每条配图的来源、授权、作者、生成工具。
- 建立侵权投诉台账：通知时间、处理时间、结果、反通知。
- 建立数据地图：哪些字段、存在哪、谁能访问、保留多久、是否出境。
- 建立供应商清单：主机、对象存储、CDN、备份、监控、邮箱，各自的数据位置与合同。

## 15. 成本估算

### 15.1 首版（月）

| 项目 | 低配 | 高配 |
| --- | --- | --- |
| VPS（2C4G） | US$12 | US$40 |
| 对象存储（50GB + 请求） | US$1 | US$5 |
| CDN（100GB/月） | US$0 | US$10 |
| 备份存储（50GB） | US$1 | US$5 |
| 监控/日志 | US$0 | US$10 |
| 域名（年费摊月） | US$1 | US$2 |
| 邮箱 | US$0 | US$6 |
| **合计** | **约 US$15/月** | **约 US$78/月** |

### 15.2 增长期（月）

| 项目 | 估算 |
| --- | --- |
| 应用 2 台（2C4G） | US$24–80 |
| 托管 PostgreSQL | US$15–100 |
| 对象存储 + CDN（1TB/月） | US$20–100 |
| 备份/日志/监控 | US$20–50 |
| 域名/邮箱 | US$2–10 |
| **合计** | **约 US$80–340/月** |

不含：法律咨询、商标注册、内容审核人力、图片版权采购、DDoS 高防、短信/邮件服务。

## 16. 附录

### 16.1 上线命令速查

```bash
# 健康检查
curl -fsS https://example.com/api/v1/health

# 查看容器
docker compose ps
docker compose logs -f --tail=200 app

# 数据库
docker compose exec db psql -U xiaoshihou -d xiaoshihou

# 备份
/srv/xiaoshihou/scripts/backup-db.sh

# 发布
export IMAGE_TAG=sha-abc1234
docker compose pull app
docker compose up -d app

# 回滚
export IMAGE_TAG=sha-previous
docker compose up -d app
```

### 16.2 需要补的代码/配置（上线前）

| 缺口 | 影响 | 建议 |
| --- | --- | --- |
| 无生产 Dockerfile | 无法标准化部署 | 按 6.2 补 |
| 无 `output: "standalone"` | 镜像大、启动慢 | 补配置 |
| 无 OSS 驱动 | 图片依赖单机 | 实现 `StorageDriver` |
| 无迁移任务 | 发布靠手工 | 增加 migration 镜像/CI job |
| 无审计日志 | 无法追责 | 增加 admin_audit_log |
| 账号注销 | 隐私权利落实 | 已加 `/me` 自助注销/匿名化；仍缺数据导出 |
| 举报入口 | 内容处置 | 已加站内举报与后台处置；仍缺处理通知/SLA |
| 用户封禁 | 重复违规处理 | 已加 `banned_at`、会话失效与内容隐藏 |
| 限流内存态 | 多实例失效 | Redis/共享限流 |
| 无限流代理头处理 | 可伪造 IP | Caddy 覆盖 XFF |
| 无安全响应头 | 攻击面较大 | Caddy 统一加 |
| AI 标识 | 合规风险 | 已加 `cover_is_ai_generated` 与前台角标；上线前确认展示范围 |
| 注册协议勾选 | 协议执行 | 已加 checkbox 并记录版本/时间 |
| 反馈与站内信 | 用户沟通 | 已加反馈列表与管理员单向站内信；无邮件通知 |
| 无找回密码 | 用户流失/投诉 | 后续加邮箱或恢复码 |
