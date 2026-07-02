import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { db, getWeekKey } from "@/lib/db";
import type { Filters, ProjectRow, WeeklyCount } from "@/lib/types";

const MODEL = "claude-sonnet-4-6";
// 控制发送给模型的数据量
const MAX_ROWS = 60;

const SYSTEM_PROMPT = `你是一名资深的中国锂电池/新能源行业分析师，长期跟踪动力电池与储能电池产业链的投资扩产动态。
你负责为行业客户撰写每周项目情报简报，风格要求：客观、数据驱动、观点凝练，避免空话套话。
输出使用简体中文 Markdown。`;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "未配置 ANTHROPIC_API_KEY，请在 .env.local 中填写后重启服务" },
      { status: 400 }
    );
  }

  let body: { rows: ProjectRow[]; filters: Filters };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }
  const { rows, filters } = body;
  if (!rows?.length) {
    return Response.json({ error: "当前没有可用于生成简报的数据，请先执行搜索" }, { status: 400 });
  }

  // 历史周度项目数量，供“趋势观察”对比
  const weekly = (
    db
      .prepare(
        "SELECT week_key AS week, COUNT(*) AS count FROM projects GROUP BY week_key ORDER BY week_key DESC LIMIT 8"
      )
      .all() as WeeklyCount[]
  ).reverse();

  const slim = rows.slice(0, MAX_ROWS).map((r) => ({
    项目名称: r.projectName,
    企业: r.company,
    地点: r.location,
    电池类型: r.batteryType,
    事件类型: r.eventType,
    投资金额: r.investment,
    产能规模: r.capacity,
    日期: r.date,
    摘要: r.summary,
  }));

  const userPrompt = `以下是本周检索到的中国大陆新建锂电池/动力电池/储能电池项目的结构化数据（JSON 数组，共 ${rows.length} 条，超出 ${MAX_ROWS} 条时已截断）：

${JSON.stringify(slim, null, 1)}

筛选条件：${JSON.stringify(filters ?? {}, null, 0)}
近几周入库项目数量（用于趋势对比，可能包含本周）：${JSON.stringify(weekly)}

请基于以上数据撰写《锂电池行业情报周报》，严格按以下 Markdown 结构输出：

## 一、本周概览
用 3-5 句话总结本周行业动态的整体趋势（项目数量、投资规模、产能规模、热门技术路线等）。

## 二、重点项目点评
挑选 3-5 个最重要的项目（依据投资金额、产能规模、企业地位），每个项目用一段话点评其战略意义。

## 三、地域热度
分析本周哪些省市活跃度最高，简述原因（产业集群、政策等）。

## 四、趋势观察
结合近几周数量数据，指出增减趋势与值得关注的变化；数据不足时说明局限。

## 五、数据附表
用 Markdown 表格输出精简版数据（列：项目名称 | 企业 | 地点 | 电池类型 | 事件 | 投资金额 | 产能规模），最多 15 行，优先保留重点项目。

注意：只依据给定数据撰写，不要编造数据中不存在的项目或数字；若某字段缺失用“—”表示。`;

  try {
    const client = new Anthropic();
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const markdown = msg.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    const weekKey = getWeekKey();
    const title = `锂电池行业情报周报 · ${weekKey}`;
    const info = db
      .prepare(
        "INSERT INTO briefings (week_key, title, filters_json, content_md, project_count) VALUES (?, ?, ?, ?, ?)"
      )
      .run(weekKey, title, JSON.stringify(filters ?? {}), markdown, rows.length);

    return Response.json({ id: Number(info.lastInsertRowid), title, markdown });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: "ANTHROPIC_API_KEY 无效，请检查 .env.local" }, { status: 401 });
    }
    if (e instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "Claude API 触发限流，请稍后重试" }, { status: 429 });
    }
    if (e instanceof Anthropic.APIError) {
      return Response.json({ error: `Claude API 错误（${e.status}）：${e.message}` }, { status: 502 });
    }
    const message = e instanceof Error ? e.message : "简报生成失败";
    return Response.json({ error: message }, { status: 500 });
  }
}
