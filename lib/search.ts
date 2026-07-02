import { buildQueries } from "./keywords";
import { extractRow, type RawNewsItem } from "./extract";
import { BATTERY_TYPES, EVENT_TYPES, CN_REGIONS, type Filters, type ProjectRow } from "./types";

interface SearchOutcome {
  rows: ProjectRow[];
  queries: string[];
  mock: boolean;
}

function rangeDates(filters: Filters): { from: Date; to: Date } {
  const to = filters.timeRange === "custom" && filters.dateTo ? new Date(filters.dateTo) : new Date();
  if (filters.timeRange === "custom" && filters.dateFrom) {
    return { from: new Date(filters.dateFrom), to };
  }
  const days = filters.timeRange === "14d" ? 14 : filters.timeRange === "30d" ? 30 : 7;
  return { from: new Date(Date.now() - days * 86400e3), to };
}

/** Google tbs 自定义日期范围参数，格式 cdr:1,cd_min:M/D/YYYY,cd_max:M/D/YYYY */
function buildTbs(filters: Filters): string {
  const { from, to } = rangeDates(filters);
  const fmt = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  return `cdr:1,cd_min:${fmt(from)},cd_max:${fmt(to)}`;
}

async function serperNews(query: string, tbs: string, apiKey: string): Promise<RawNewsItem[]> {
  const res = await fetch("https://google.serper.dev/news", {
    method: "POST",
    headers: { "X-API-KEY": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ q: query, gl: "cn", hl: "zh-cn", num: 20, tbs }),
  });
  if (!res.ok) {
    throw new Error(`Serper API 请求失败 (${res.status})：${(await res.text()).slice(0, 200)}`);
  }
  const data = (await res.json()) as { news?: RawNewsItem[] };
  return data.news ?? [];
}

/** 结果必须能识别出电池类型和事件类型，且满足用户筛选条件 */
function matchesFilters(row: ProjectRow, filters: Filters, fullText: string): boolean {
  if (!row.batteryType || !row.eventType) return false;
  if (filters.batteryTypes.length && !filters.batteryTypes.some((t) => fullText.includes(t.replace("电池", "")) || row.batteryType === t)) {
    return false;
  }
  if (filters.eventTypes.length && !filters.eventTypes.includes(row.eventType as (typeof EVENT_TYPES)[number])) {
    return false;
  }
  if (filters.regions.length && !filters.regions.some((r) => row.location.includes(r) || fullText.includes(r))) {
    return false;
  }
  return true;
}

export async function runSearch(filters: Filters): Promise<SearchOutcome> {
  const queries = buildQueries(filters);
  const apiKey = process.env.SERPER_API_KEY;

  if (!apiKey) {
    return { rows: buildMockRows(filters), queries, mock: true };
  }

  const tbs = buildTbs(filters);
  const settled = await Promise.allSettled(queries.map((q) => serperNews(q, tbs, apiKey)));

  const failures = settled.filter((s) => s.status === "rejected");
  if (failures.length === settled.length) {
    throw new Error((failures[0] as PromiseRejectedResult).reason?.message ?? "所有搜索请求均失败");
  }

  const seen = new Set<string>();
  const rows: ProjectRow[] = [];
  for (const s of settled) {
    if (s.status !== "fulfilled") continue;
    for (const item of s.value) {
      if (!item.link || seen.has(item.link)) continue;
      const titleKey = (item.title ?? "").replace(/\s/g, "").slice(0, 24);
      if (titleKey && seen.has(titleKey)) continue;
      seen.add(item.link);
      if (titleKey) seen.add(titleKey);

      const row = extractRow(item);
      const fullText = `${item.title ?? ""} ${item.snippet ?? ""}`;
      if (matchesFilters(row, filters, fullText)) rows.push(row);
    }
  }

  rows.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return { rows, queries, mock: false };
}

// ---------------------------------------------------------------------------
// 未配置 SERPER_API_KEY 时的演示数据，保证应用开箱即可体验完整流程
// ---------------------------------------------------------------------------

const MOCK_COMPANIES = [
  "宁德时代", "比亚迪", "亿纬锂能", "国轩高科", "中创新航", "蜂巢能源", "欣旺达",
  "瑞浦兰钧", "楚能新能源", "海辰储能", "孚能科技", "正力新能", "鹏辉能源", "派能科技",
  "远景动力", "力神电池", "南都电源", "赣锋锂业",
];
const MOCK_CITIES: [string, string][] = [
  ["四川", "宜宾"], ["江苏", "常州"], ["福建", "宁德"], ["广东", "惠州"], ["安徽", "合肥"],
  ["湖北", "荆门"], ["山东", "枣庄"], ["江西", "宜春"], ["浙江", "湖州"], ["河南", "郑州"],
  ["广西", "柳州"], ["重庆", "重庆"], ["湖南", "长沙"], ["江苏", "盐城"], ["贵州", "贵阳"],
];

function buildMockRows(filters: Filters): ProjectRow[] {
  const bts = filters.batteryTypes.length ? filters.batteryTypes : [...BATTERY_TYPES];
  const ets = filters.eventTypes.length ? filters.eventTypes : [...EVENT_TYPES];
  const regionPool = filters.regions.length
    ? MOCK_CITIES.filter(([p]) => filters.regions.includes(p))
    : MOCK_CITIES;
  const cities = regionPool.length
    ? regionPool
    : filters.regions.map((r) => [r, r] as [string, string]);
  const { from, to } = rangeDates(filters);
  const span = Math.max(to.getTime() - from.getTime(), 86400e3);
  const stamp = Date.now();

  const rows: ProjectRow[] = [];
  const count = 16;
  for (let i = 0; i < count; i++) {
    const company = MOCK_COMPANIES[i % MOCK_COMPANIES.length];
    const bt = bts[i % bts.length];
    const et = ets[i % ets.length];
    const [province, city] = cities[i % cities.length];
    const capacity = [10, 12, 15, 20, 24, 30, 36, 40][i % 8];
    const investment = [20, 35, 50, 65, 80, 100, 120, 150][i % 8];
    const date = new Date(from.getTime() + (span * (i + 1)) / (count + 1)).toISOString().slice(0, 10);
    const phase = et === "扩产" ? "二期" : "";
    rows.push({
      projectName: `${company}${city}${bt}${phase}项目`,
      company,
      location: province === city ? province : `${province}·${city}`,
      batteryType: bt,
      eventType: et,
      investment: `${investment}亿元`,
      capacity: `${capacity}GWh`,
      date,
      sourceUrl: `https://example.com/mock/${stamp}-${i}`,
      sourceTitle: `【演示】总投资${investment}亿元！${company}${capacity}GWh${bt}项目在${city}${et === "新建" ? "落地" : et}`,
      summary: `[演示数据] ${company}在${province}${city}${et}${bt}生产基地${phase}，规划产能${capacity}GWh，总投资约${investment}亿元，建成后预计年产值超${investment * 2}亿元。`,
    });
  }
  rows.sort((a, b) => b.date.localeCompare(a.date));
  return rows;
}
