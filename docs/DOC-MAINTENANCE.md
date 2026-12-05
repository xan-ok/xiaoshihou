# 文档关联更新规则（Checklist）

> 版本：v1.0（2026-12-05）
> 原则：**代码是事实来源，文档与代码同一次提交更新。** 不允许「代码先上、文档以后补」；不允许保留已下线功能的描述。

## 1. 文档职责

| 文档 | 唯一职责 | 什么时候必须改 |
| --- | --- | --- |
| [FEATURES.md](FEATURES.md) | 全站功能唯一索引：路由、功能、权限、状态机、表、迁移、接口、限制 | 任何功能新增/修改/下线、接口或表变更 |
| [PRODUCT.md](../PRODUCT.md) | 产品定位、范围、业务规则、已确认决策、里程碑 | 需求、范围、业务规则、验收标准变化 |
| [STATUS.md](../STATUS.md) | 阶段进展、交付内容、验证结果、待验收项、已知限制 | 每个里程碑/批次完成或验证结果变化 |
| [README.md](../README.md) | 简体入门：三语、功能范围、本地启动、结构 | 启动方式、技术栈、目录、功能范围变化 |
| [README.zh-TW.md](../README.zh-TW.md) | 繁体入门 | 同上 |
| [README.en.md](../README.en.md) | 英文入门 | 同上 |
| [docs/README.md](README.md) | 文档总入口、文档地图、代码事实基线、上线阻断项 | 新增/删除文档、基线事实、上线条件变化 |
| [i18n.md](i18n.md) | 语言判断、文案机制、数据翻译边界 | 语言、路由前缀、翻译策略、语言 Cookie 变化 |
| [share-card.md](share-card.md) | 分享卡片入口、尺寸、文案、UTM、回退 | 分享入口、卡片内容、链接参数变化 |
| [deployment/launch-plan.md](deployment/launch-plan.md) | 域名、主机、存储、备份、监控、发布回滚 | 部署架构、依赖、上线条件、容量事实变化 |
| [risk/risk-register.md](risk/risk-register.md) | 版权、内容、隐私、主机、未成年人等风险 | 新风险、风险状态变化、缓解措施变化 |
| `legal/*.md` 及 `legal/en/`、`legal/zh-tw/` | 用户协议、隐私政策、社区公约、侵权投诉 | 收集的数据、功能范围、用户权利义务、适用法律变化 |

## 2. 按变更类型的必改清单

### 2.1 新增或修改页面 / 路由

- [ ] [FEATURES.md](FEATURES.md) 第 1 节新增/修改路由行（ID、路径、访问权限、代码位置、关联文档）
- [ ] 对应前台/后台功能表（第 2/3 节）补行为与边界
- [ ] [README.md](../README.md)、[README.zh-TW.md](../README.zh-TW.md)、[README.en.md](../README.en.md) 的功能范围
- [ ] 涉及新用户可见文案时，更新 [i18n.md](i18n.md) 或对应 `COPY`
- [ ] 涉及数据收集时，更新 [隐私政策](legal/privacy-policy.md) 三语版本
- [ ] 涉及用户权利义务时，更新 [用户协议](legal/terms-of-service.md) 三语版本

### 2.2 新增或修改接口

- [ ] [FEATURES.md](FEATURES.md) 第 10 节接口表
- [ ] [README.md](../README.md) 接口表（三语版本至少同步路径与权限）
- [ ] 请求/响应字段或错误码变化时，更新 [PRODUCT.md](../PRODUCT.md) 对应业务规则
- [ ] 涉及限流、上传、鉴权时，更新 [deployment/launch-plan.md](deployment/launch-plan.md) 与 [risk/risk-register.md](risk/risk-register.md)

### 2.3 新增数据库表 / 字段 / 迁移

- [ ] [FEATURES.md](FEATURES.md) 第 9 节数据表与迁移表
- [ ] [README.md](../README.md) 数据模型段落
- [ ] [隐私政策](legal/privacy-policy.md) 第 2 节与附录数据清单（三语）
- [ ] [deployment/launch-plan.md](deployment/launch-plan.md) 备份、迁移、恢复说明
- [ ] 涉及新枚举时，更新 [FEATURES.md](FEATURES.md) 状态机与 [PRODUCT.md](../PRODUCT.md)

### 2.4 权限、角色、封禁、注销

- [ ] [FEATURES.md](FEATURES.md) 第 4、5 节
- [ ] [PRODUCT.md](../PRODUCT.md) 用户体系/管理后台
- [ ] [用户协议](legal/terms-of-service.md) 与 [隐私政策](legal/privacy-policy.md) 三语
- [ ] [risk/risk-register.md](risk/risk-register.md) 账号与内容治理风险

### 2.5 内容状态机变化

- [ ] [FEATURES.md](FEATURES.md) 第 5 节状态图与状态表
- [ ] [PRODUCT.md](../PRODUCT.md) 对应功能规则
- [ ] [README.md](../README.md) 数据模型
- [ ] [用户协议](legal/terms-of-service.md)、[社区公约](legal/community-guidelines.md) 三语
- [ ] 后台审核/处置说明与 [deployment/launch-plan.md](deployment/launch-plan.md) 运营流程

### 2.6 新增或修改用户数据收集

- [ ] [隐私政策](legal/privacy-policy.md) 第 2 节、Cookie 清单、附录数据清单（三语）
- [ ] [docs/README.md](README.md) 第 3.2/3.3 节代码事实基线
- [ ] [FEATURES.md](FEATURES.md) 相关功能行
- [ ] [risk/risk-register.md](risk/risk-register.md) 隐私风险
- [ ] 若新增非必要 Cookie/统计/广告，必须重新评估同意机制

### 2.7 新增语言、地区、分享或法律文本

- [ ] 语言：[i18n.md](i18n.md)、三份 README、[FEATURES.md](FEATURES.md) 第 8 节
- [ ] 地区：`lib/regions.ts`、[FEATURES.md](FEATURES.md)、[PRODUCT.md](../PRODUCT.md)、三语法律文本中的地区描述
- [ ] 分享：`docs/share-card.md`、[FEATURES.md](FEATURES.md) 7.4、[PRODUCT.md](../PRODUCT.md) 4.6
- [ ] 法律：同步 `legal/`、`legal/en/`、`legal/zh-tw/` 三份，确保同日生效、同版本号、同变量值

### 2.8 部署、存储、域名、服务商变化

- [ ] [deployment/launch-plan.md](deployment/launch-plan.md)
- [ ] [docs/README.md](README.md) 第 2、4 节
- [ ] [README.md](../README.md) 环境变量与启动方式
- [ ] [risk/risk-register.md](risk/risk-register.md) 主机、备份、跨境数据风险

## 3. 提交前检查

- [ ] `docs/FEATURES.md` 中受影响行已更新，ID 未重复
- [ ] 文档内部链接可打开；没有指向已删除文件的引用
- [ ] 三份 README 的功能范围一致
- [ ] 三语法律文本的功能、数据、日期、邮箱一致
- [ ] 文档中不再出现已下线功能或旧数量（条目数、封面数、语言数）
- [ ] 代码改动时通过 `pnpm typecheck`、`pnpm lint`、`pnpm build`
- [ ] 文档改动时运行链接检查（见第 4 节）

## 4. 链接检查

仓库内 Markdown 链接可用脚本快速检查：

```bash
# 列出所有相对链接并检查目标文件是否存在
python3 - <<'PY'
import re, pathlib
root = pathlib.Path('.')
bad = []
for md in root.rglob('*.md'):
    if 'node_modules' in md.parts:
        continue
    text = md.read_text(encoding='utf-8', errors='ignore')
    for target in re.findall(r'\]\(([^)]+)\)', text):
        if target.startswith(('http://', 'https://', '#', 'mailto:')):
            continue
        path = (md.parent / target.split('#')[0]).resolve()
        if not path.exists():
            bad.append(f'{md}: {target}')
print('\n'.join(bad) if bad else 'OK')
PY
```

## 5. 文档版本与事实基线

- 文档头部保留「版本 + 日期」；每次实质修改更新日期，版本号按 `v1.x` 递增。
- 代码事实基线以 [docs/README.md](README.md) 第 3 节和 [FEATURES.md](FEATURES.md) 为准；两者冲突时先改 FEATURES，再同步 README。
- 历史里程碑保留在 [STATUS.md](../STATUS.md)，但**当前状态**段落必须反映最新代码，不得只追加不修正。
