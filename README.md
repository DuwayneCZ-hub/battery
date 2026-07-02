# 锂电池行业情报周报

本地运行的全栈 Web 应用：自动搜索、聚合、筛选中国大陆「每周新建锂电池 / 动力电池 / 储能电池项目」情报，生成结构化数据表格 + AI 简报。

## 功能

- **搜索聚合**：按「电池类型 × 事件类型 × 省份」自动组合关键词，调用 Serper（Google News）搜索过去 7/14/30 天或自定义时间段的新闻
- **筛选面板**：电池类型（锂电池 / 动力电池 / 储能电池 / 钠离子 / 固态）、事件类型（新建 / 签约 / 开工 / 投产 / 扩产）、中国大陆省份多选、时间范围、补充关键词
- **结构化表格**：自动从新闻标题/摘要提取项目名称、企业、地点、投资金额、产能规模等字段；支持排序、表内搜索、分页、导出 CSV / Excel
- **AI 简报**：一键调用 Claude（`claude-sonnet-4-6`）生成本周概览、重点项目点评、地域热度、趋势观察和数据附表；支持复制 Markdown、导出 PDF
- **历史存档**：搜索结果与简报自动存入本地 SQLite；「历史存档」页可回看往期简报和每周项目数量趋势折线图

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置密钥
cp .env.example .env.local
# 编辑 .env.local，填入 ANTHROPIC_API_KEY 和 SERPER_API_KEY

# 3. 启动
npm run dev
```

浏览器打开 http://localhost:3000 即可使用。

> 未配置 `SERPER_API_KEY` 时，搜索返回**演示数据**（页面会有黄色提示条），方便先体验完整流程；未配置 `ANTHROPIC_API_KEY` 时，「生成简报」会给出明确的错误提示。

## 环境变量

| 变量 | 用途 | 获取方式 |
|------|------|----------|
| `ANTHROPIC_API_KEY` | 调用 Claude 生成简报 | https://platform.claude.com/ |
| `SERPER_API_KEY` | Google News 搜索 | https://serper.dev/（免费 2500 次） |

## 技术栈

- **前端 / 后端**：Next.js 16（App Router）+ Tailwind CSS v4 + shadcn/ui
- **数据库**：SQLite（better-sqlite3），文件位于 `data/battery-intel.db`
- **AI**：Anthropic API（`claude-sonnet-4-6`），官方 `@anthropic-ai/sdk`
- **搜索**：Serper API（Google News，`gl=cn` / `hl=zh-cn`）
- **图表**：Recharts；**导出**：xlsx（Excel）、jspdf + html2canvas-pro（PDF）

## 目录结构

```
app/
  page.tsx               # 情报搜索主页（筛选 + 表格 + 简报）
  history/page.tsx       # 历史存档（趋势图 + 往期简报）
  api/search/route.ts    # 搜索聚合 + 字段提取 + 入库
  api/briefing/route.ts  # Claude 简报生成 + 存档
  api/history/...        # 历史简报与周度统计
components/
  filter-panel.tsx       # 筛选面板
  results-table.tsx      # 结果表格（排序/搜索/分页/导出）
  briefing-panel.tsx     # 简报生成
  markdown-report.tsx    # Markdown 渲染 + 复制 / PDF 导出
  trend-chart.tsx        # 周度趋势折线图
lib/
  db.ts                  # SQLite 初始化与 schema
  keywords.ts            # 关键词组合策略
  search.ts              # Serper 调用 + 演示数据回退
  extract.ts             # 字段抽取（正则 + 词典）
  types.ts               # 共享类型与常量
data/                    # SQLite 数据文件（自动创建，已 gitignore）
```

## 说明与限制

- 字段提取基于规则（正则 + 企业/城市词典），对新闻标题格式敏感，个别字段可能缺失（显示为 —）；简报生成时 Claude 只依据已提取的数据撰写
- 搜索关键词组合上限 12 组/次，以控制 Serper 配额消耗
- 数据仅供行业研究参考，重要信息请以来源原文为准
