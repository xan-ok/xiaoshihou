# 小时候 · 自动化 E2E 测试总报告

> 日期：2026-12-06
> 范围：前台 28 条 + 后台 16 条，共 44 条 Playwright E2E 用例
> 结论：**44 / 44 全部通过（100%）**，失败 0、跳过 0、todo 0；共 89 张截图

## 1. 环境与版本

| 项目 | 版本 / 说明 |
| --- | --- |
| 操作系统 | macOS，本地开发环境 |
| Node.js | v27.0.0-alpha.0.1.0（仅用于本地测试；生产请使用受支持的 Node LTS） |
| 包管理器 | npm 12.2.2；项目声明 `pnpm@12.26.0`，本轮统一使用 `npx playwright test` |
| Next.js | 16.5.0 |
| React | 19.3.1 |
| TypeScript | 5.x |
| 数据库 | PostgreSQL 18.4（Homebrew 本地实例） |
| E2E 框架 | `@playwright/test` 1.65.2，Chromium |
| 运行地址 | `http://localhost:3000`，健康检查 `/api/v1/health` |
| 执行方式 | 单 worker 串行；`webServer` 自动启动 `npm run dev`，已有服务时复用 |
| 管理员账号 | 从被忽略的 `storage/credentials/admin.txt` 读取，不写入仓库与报告 |

## 2. 执行命令

```bash
# 全量 E2E（自动完成测试账号注册、管理员登录态生成、测试数据清理）
npx playwright test

# 仅前台
npx playwright test tests/auth.spec.ts tests/browse.spec.ts tests/feedback.spec.ts \
  tests/inbox.spec.ts tests/item.spec.ts tests/locale.spec.ts tests/me.spec.ts \
  tests/plaza.spec.ts tests/report.spec.ts tests/submit.spec.ts

# 仅后台
npx playwright test tests/admin-auth.spec.ts tests/admin-items.spec.ts \
  tests/admin-moderation.spec.ts tests/admin-other.spec.ts
```

> 项目脚本 `pnpm test:e2e` 等价于 `playwright test`。本轮因本机 corepack/pnpm 缓存问题，实际使用 `npx playwright test` 执行。

## 3. 通过率汇总

| 范围 | 用例数 | 通过 | 失败 | 跳过 | 通过率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 前台 | 28 | 28 | 0 | 0 | 100% |
| 后台 | 16 | 16 | 0 | 0 | 100% |
| **合计** | **44** | **44** | **0** | **0** | **100%** |

## 4. 功能清单与对应用例

### 4.1 前台（28 条）

| 功能 | 用例 | 文件 |
| --- | --- | --- |
| 注册协议与 14 周岁勾选、成功注册 | 注册强制勾选协议与年龄确认，并通过真实表单完成注册 | `tests/auth.spec.ts` |
| 登录失败提示、正常登录、退出 | 密码错误提示与正常登录、退出 | `tests/auth.spec.ts` |
| 未登录受限页跳转 | 未登录访问受限页面会跳转或提示登录 | `tests/auth.spec.ts` |
| 404 与未知条目 | 404 页面与未知条目 | `tests/auth.spec.ts` |
| 独立会话退出 | 登录后可从页面直接退出（使用独立会话，不影响其他用例） | `tests/auth.spec.ts` |
| 登录 `next` 回跳 | 登录表单可通过 next 参数回到原页面 | `tests/auth.spec.ts` |
| 首页与关键词搜索 | 首页展示分类与最新条目，关键词搜索命中真实条目 | `tests/browse.spec.ts` |
| 组合搜索 | 搜索面板组合关键词、分类、地区、年代并展示结果 | `tests/browse.spec.ts` |
| 分类筛选 | 分类页可按地区和年代组合筛选 | `tests/browse.spec.ts` |
| 搜索空状态 | 搜索无结果时展示空状态并可清空条件 | `tests/browse.spec.ts` |
| 分类分页 | 分类分页可翻到下一页 | `tests/browse.spec.ts` |
| 游客反馈 | 游客可提交反馈并写入数据库 | `tests/feedback.spec.ts` |
| 登录用户反馈 | 登录用户反馈会关联账号 | `tests/feedback.spec.ts` |
| 站内信未读与已读 | 未读数量展示，逐条已读与全部已读 | `tests/inbox.spec.ts` |
| 条目详情与评分 | 条目详情完整展示，怀旧指数可提交并修改 | `tests/item.spec.ts` |
| 收藏与取消收藏 | 收藏后可在我的旧藏看到，并能取消收藏 | `tests/item.spec.ts` |
| 条目评论 | 评论发布、展示与作者删除 | `tests/item.spec.ts` |
| 条目补充 | 补充提交后进入待审核，并显示在我的补充 | `tests/item.spec.ts` |
| 分享卡片 | 分享卡片生成、UTM 链接与 PNG 下载 | `tests/item.spec.ts` |
| 根路径语言判断 | 根路径按浏览器语言跳转到简体中文 | `tests/locale.spec.ts` |
| 三语渲染 | 三种语言页面分别渲染对应文案 | `tests/locale.spec.ts` |
| 语言切换 | 语言切换器写入 Cookie 并停留在当前页面 | `tests/locale.spec.ts` |
| 个人资料 | 个人资料可修改介绍与生日并持久化 | `tests/me.spec.ts` |
| 个人中心子页面 | 个人中心各子页面均可打开并展示对应内容 | `tests/me.spec.ts` |
| 头像菜单 | 头像菜单可跳转到个人中心子页面 | `tests/me.spec.ts` |
| 广场发帖与互动 | 发帖、点赞、收藏、评论、删除评论与删除帖子 | `tests/plaza.spec.ts` |
| 四类举报 | 四类目标均可举报，重复举报会被拒绝 | `tests/report.spec.ts` |
| 投稿待审 | 登录用户可提交条目，进入我的投稿并显示待审核 | `tests/submit.spec.ts` |

### 4.2 后台（16 条）

| 功能 | 用例 | 文件 |
| --- | --- | --- |
| 未登录访问后台 | 未登录访问后台会跳转到登录页并带上返回地址 | `tests/admin-auth.spec.ts` |
| 普通用户权限拦截 | 普通用户访问后台被拒绝并显示 404 | `tests/admin-auth.spec.ts` |
| 管理员真实登录 | 管理员通过真实登录表单进入后台概览 | `tests/admin-auth.spec.ts` |
| 后台三语渲染 | 后台概览与导航在繁中、英文下正常渲染 | `tests/admin-auth.spec.ts` |
| 四端冒烟 | 后台关键页面在 375 / 768 / 1024 / 1440 四端冒烟 | `tests/admin-auth.spec.ts` |
| 条目审核与上下架 | 待审条目可审核通过、下线、重新上架与驳回 | `tests/admin-items.spec.ts` |
| 条目编辑与地区修改 | 条目编辑可修改标题、分类、地区、年代与别名 | `tests/admin-items.spec.ts` |
| 条目合并 | 重复条目合并后旧链接永久跳转，评论与补充一并迁移 | `tests/admin-items.spec.ts` |
| 补充审核 | 补充审核：通过后公开，拒绝后保持隐藏 | `tests/admin-moderation.spec.ts` |
| 条目评论处置 | 条目评论可隐藏、恢复可见与软删除 | `tests/admin-moderation.spec.ts` |
| 帖子处置 | 广场帖子可隐藏、恢复公开与删除 | `tests/admin-moderation.spec.ts` |
| 举报内容处置 | 举报处置：隐藏、删除与驳回 | `tests/admin-moderation.spec.ts` |
| 举报封禁作者 | 举报用户可选择封禁作者 | `tests/admin-moderation.spec.ts` |
| 用户封禁与解封 | 用户可封禁与解封，封禁后登录被拒绝 | `tests/admin-moderation.spec.ts` |
| 反馈状态流转 | 反馈状态可按待处理、处理中、已处理流转 | `tests/admin-other.spec.ts` |
| 站内信单发与广播 | 站内信单发与全站广播均写入收件箱 | `tests/admin-other.spec.ts` |

## 5. 后台覆盖明细

| 验收点 | 实际验证 |
| --- | --- |
| 管理员登录与权限拦截 | 未登录跳转 `/zh-cn/login?next=...`；普通用户访问 `/zh-cn/admin` 返回 404；管理员通过真实表单登录后进入概览，导航 10 个入口可见 |
| 条目审核通过/驳回与上下架 | 待审条目「通过」→ `published` 且写入 `approved_at`；「下线」→ `offline`；「上架」→ `published`；「驳回」→ `offline` |
| 条目编辑与地区修改 | 标题、分类、地区（中国大陆→台湾）、年代、摘要、别名、AI 标识、状态全部落库；前台详情同步展示 |
| 条目合并 | 目标条目必须上架；合并后源条目 `offline` + `merged_into_id`，名称与别名保留到目标，评论与补充迁移；旧链接 308 永久跳转 |
| 补充审核 | 通过后 `visible` 且详情页公开；拒绝后 `hidden` 且详情页不展示；两者均写入 `reviewed_at` |
| 评论处置 | 隐藏 → `hidden`；恢复可见 → `visible`；删除 → `deleted` |
| 帖子处置 | 隐藏 → `hidden`；恢复公开 → `visible`；删除 → `deleted`；删除后可再次恢复 |
| 举报处置 | 隐藏内容 → 帖子 `hidden` 且举报 `resolved`；删除内容 → 帖子 `deleted` 且举报 `resolved`；驳回 → 举报 `dismissed` 且内容保持 `visible` |
| 举报封禁作者 | 用户举报选择「封禁作者」→ 目标用户 `banned_at` 写入，举报 `resolved` |
| 用户封禁与解封 | 封禁后立即删除会话、登录提示「该账号已被封禁」；解封后可正常登录 |
| 反馈状态流转 | `pending → processing → resolved`（写入 `handled_at` / `handled_by`）→ 重新打开 `pending` |
| 站内信 | 单发写入指定用户；全站广播按未注销、未封禁用户数逐条写入；用户在 `/me/inbox` 可见 |
| 三语渲染 | `/zh-tw/admin`、`/en/admin` 概览标题、导航与管理员信息正确 |
| 四端冒烟 | 概览、条目、举报、用户、站内信在 375 / 768 / 1024 / 1440 宽度无横向滚动，关键标题与后台导航可见 |

## 6. 发现并修复的问题

### 6.1 产品问题

| 问题 | 原因 | 修复 |
| --- | --- | --- |
| 举报成功后页面不显示成功提示 | `/api/v1/reports` 重定向为 `report=<提示文案>`，页面判断 `report === "ok"` | 成功统一返回 `report=ok`；已随前台 E2E 提交 `6c3f04f` |

后台 16 条用例执行中未发现新的产品功能缺陷；上下架、合并、审核、处置、封禁、反馈与站内信行为均与产品文档一致。

### 6.2 测试实现问题（已修复）

| 问题 | 处理 |
| --- | --- |
| 后台站内信用例的广播会为所有活跃用户写入消息，污染后续 `inbox.spec.ts` 的未读数断言 | 用例结束即时删除本轮单发与广播消息；`tests/cleanup.ts` 同时增加 `title like 'E2E %'` 兜底 |
| 后台「举报用户」用例以 `e2e_alice` 为举报人，导致 `report.spec.ts` 统计到额外 `user` 类型举报 | 举报人改为 `e2e_bob`，避免影响前台举报清单断言 |
| Playwright 中手动 `browser.newContext()` 会继承测试的 `storageState`，导致「管理员重新登录」「封禁用户登录」用例直接带上管理员会话 | 对需要游客态的上下文显式传入 `storageState: { cookies: [], origins: [] }` |
| 封禁测试中的目标用户若使用共享账号会波及其他用例 | 新增 `e2e_ban_*` / `e2e_user_*` 一次性用户，复制测试账号密码哈希，用例结束由全局清理删除 |
| 桌面表格与移动卡片同时存在于 DOM，按钮选择器可能 strict mode 冲突 | 列表操作统一限定在 `table tbody tr` 或 `article` 作用域内 |

## 7. 测试数据与清理

- 测试账号：`e2e_alice`、`e2e_bob`，注册用例生成 `e2e_reg_*`，封禁用例生成 `e2e_ban_*` / `e2e_user_*`。
- 管理员登录态：`tests/global-setup.ts` 读取 `storage/credentials/admin.txt`，通过真实登录接口生成 `tests/.auth/admin.json`。
- 清理范围：测试账号及其投稿、帖子、条目评论、帖子评论、补充、评分、收藏、举报、反馈、站内信、会话；`title like 'E2E %'` 的站内信一并清理。
- 清理时机：全局 setup 先清理一次历史残留；全局 teardown 再清理一次。
- 运行后核验（全部为 0）：

```text
users(e2e_*)=0  items=0  posts=0  comments=0  post_comments=0
supplements=0  feedback=0  user_messages=0  reports=0  item_aliases=0
```

## 8. 截图索引（共 89 张，`docs/test-reports/`）

### 8.1 后台新增截图（35 张）

| 模块 | 截图 |
| --- | --- |
| 登录与权限 | `admin-guest-redirect.png`、`admin-forbidden.png`、`admin-login-dashboard.png` |
| 三语与四端 | `admin-dashboard-zh-tw.png`、`admin-dashboard-en.png`、`admin-responsive-375.png`、`admin-responsive-768.png`、`admin-responsive-1024.png`、`admin-responsive-1440.png` |
| 条目 | `admin-items-approved.png`、`admin-items-offline.png`、`admin-items-rejected.png`、`admin-item-edit.png`、`admin-item-saved.png`、`admin-item-merged.png`、`admin-item-merge-redirect.png` |
| 补充审核 | `admin-supplement-approved.png`、`admin-supplement-rejected.png`、`admin-supplement-public.png` |
| 评论与帖子 | `admin-comment-hidden.png`、`admin-comment-deleted.png`、`admin-post-hidden.png`、`admin-post-deleted.png` |
| 举报与用户 | `admin-report-hidden.png`、`admin-report-deleted.png`、`admin-report-dismissed.png`、`admin-report-user-banned.png`、`admin-user-banned.png`、`admin-user-banned-login.png`、`admin-user-unbanned.png` |
| 反馈与站内信 | `admin-feedback-processing.png`、`admin-feedback-resolved.png`、`admin-message-single.png`、`admin-message-broadcast.png`、`admin-message-inbox.png` |

### 8.2 前台既有截图（54 张）

| 模块 | 截图 |
| --- | --- |
| 认证 | `auth-register-form`、`auth-register-success`、`auth-login-error`、`auth-login-success`、`auth-logout`、`auth-me-guest`、`auth-account-menu` |
| 首页与搜索 | `home-overview`、`search-keyword-results`、`search-combined-filters`、`search-empty`、`category-overview`、`category-region-decade-filter`、`category-pagination` |
| 条目 | `item-detail`、`item-rating-updated`、`item-favorited`、`item-comment-created`、`item-comment-deleted`、`item-share-card` |
| 广场 | `plaza-new-form`、`plaza-post-detail`、`plaza-liked-favorited`、`plaza-favorite-in-me`、`plaza-comment-created`、`plaza-post-deleted` |
| 反馈与收件箱 | `feedback-form`、`feedback-submitted`、`inbox-menu-badge`、`inbox-unread`、`inbox-one-read`、`inbox-all-read` |
| 举报 | `report-item-success`、`report-post-success`、`report-comment-success`、`report-user-success` |
| 个人中心 | `me-profile`、`me-profile-edited`、`me-submissions`、`me-submissions-pending`、`me-supplements`、`me-supplements-pending`、`me-comments`、`me-posts`、`me-favorites`、`me-favorites-page`、`me-inbox` |
| 多语言与错误页 | `locale-zh-cn`、`locale-zh-tw`、`locale-en`、`locale-switch-en`、`locale-switch-zh-tw`、`not-found-page` |
| 投稿 | `submit-form` |

> 表中未带 `.png` 后缀的条目均对应同名 PNG 文件。

## 9. 未覆盖项与已知风险

| 项目 | 说明 |
| --- | --- |
| 管理员改密 | 未自动化，避免轮换真实管理员密码；`/admin/settings` 表单与校验逻辑已人工走查，改密会改变本地凭据文件 |
| 条目封面替换 / 图库上传 | 未在后台用例中覆盖文件上传与存储副作用；仅验证封面 AI 标识开关 |
| 四端冒烟深度 | 只验证无横向滚动、关键标题与导航可见，不做像素级视觉回归；视觉细节仍建议人工抽查 |
| 合并不可逆 | 合并会下线源条目并永久跳转，测试仅使用 `e2e_*` 一次性条目；生产操作仍建议人工复核 |
| 广播规模 | 广播为逐用户写入，本地按实际活跃用户数断言；大规模用户下的性能与队列化未验证 |
| 角色体系 | 仅 `user` / `admin` 两种角色，未覆盖多管理员、角色编辑与权限细分 |
| 限流 | 后台用例未系统覆盖提交限流边界；测试通过随机 `x-forwarded-for` 规避本地内存限流 |
| 外部通知 | 举报、封禁、反馈、站内信均不发送邮件/短信，相关外部通道未覆盖 |
| 并发 | 单 worker 串行执行，未验证多 worker 并发下的数据竞争与限流行为 |
| 生产环境 | 生产 `next start` 在 Node v27 存在 Next 16.5 兼容问题，部署前需切换到受支持 Node LTS；Docker 未实机验证 |

## 10. 结论

本轮在真实浏览器中操作真实页面与接口，完成后台 16 条自动化用例，并与前台 28 条用例一起全量回归。最终 **44/44 通过，0 失败、0 跳过**，测试数据清理后数据库无 `e2e_*` 残留。后台核心审核、处置、封禁、反馈与站内信链路可用。
