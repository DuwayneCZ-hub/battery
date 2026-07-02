import { EVENT_SYNONYMS } from "./keywords";
import { CN_REGIONS, type ProjectRow } from "./types";

/** 主要电池产业城市 → 省份，用于把地点显示为“省份·城市” */
const CITY_TO_PROVINCE: Record<string, string> = {
  宜宾: "四川", 遂宁: "四川", 成都: "四川", 眉山: "四川", 达州: "四川",
  常州: "江苏", 溧阳: "江苏", 盐城: "江苏", 南京: "江苏", 无锡: "江苏", 南通: "江苏", 苏州: "江苏",
  宁德: "福建", 厦门: "福建", 福州: "福建", 泉州: "福建",
  惠州: "广东", 深圳: "广东", 广州: "广东", 佛山: "广东", 肇庆: "广东", 东莞: "广东", 珠海: "广东",
  合肥: "安徽", 滁州: "安徽", 芜湖: "安徽", 蚌埠: "安徽",
  荆门: "湖北", 武汉: "湖北", 宜昌: "湖北", 襄阳: "湖北",
  长沙: "湖南", 湘潭: "湖南", 宁乡: "湖南",
  枣庄: "山东", 济宁: "山东", 青岛: "山东", 济南: "山东",
  郑州: "河南", 洛阳: "河南", 新乡: "河南",
  西安: "陕西", 咸阳: "陕西",
  温州: "浙江", 湖州: "浙江", 嘉兴: "浙江", 衢州: "浙江", 杭州: "浙江",
  赣州: "江西", 宜春: "江西", 新余: "江西", 南昌: "江西", 上饶: "江西",
  石家庄: "河北", 唐山: "河北", 保定: "河北",
  太原: "山西", 大同: "山西",
  沈阳: "辽宁", 大连: "辽宁",
  长春: "吉林", 哈尔滨: "黑龙江",
  呼和浩特: "内蒙古", 鄂尔多斯: "内蒙古", 包头: "内蒙古",
  柳州: "广西", 南宁: "广西", 玉林: "广西",
  贵阳: "贵州", 铜仁: "贵州",
  昆明: "云南", 曲靖: "云南", 玉溪: "云南",
  兰州: "甘肃", 金昌: "甘肃",
  西宁: "青海", 银川: "宁夏", 乌鲁木齐: "新疆",
  海口: "海南", 儋州: "海南",
};

/** 常见电池/新能源企业，用于提取企业名称 */
const KNOWN_COMPANIES = [
  "宁德时代", "比亚迪", "弗迪电池", "亿纬锂能", "国轩高科", "中创新航", "蜂巢能源",
  "欣旺达", "瑞浦兰钧", "楚能新能源", "远景动力", "海辰储能", "力神电池", "孚能科技",
  "正力新能", "鹏辉能源", "南都电源", "派能科技", "赣锋锂业", "天齐锂业", "雄韬股份",
  "天能股份", "超威集团", "多氟多", "星恒电源", "横店东磁", "珠海冠宇", "豪鹏科技",
  "德赛电池", "阳光电源", "科陆电子", "盟固利", "捷威动力", "宁德新能源", "ATL",
  "璞泰来", "恩捷股份", "天赐材料", "格林美", "华友钴业", "容百科技", "当升科技",
  "中伟股份", "湖南裕能", "德方纳米", "龙蟠科技", "贝特瑞", "杉杉股份", "中科电气",
];

const eventPriority = ["投产", "开工", "签约", "扩产", "新建"];

export function detectBatteryType(text: string): string {
  if (/固态电池|半固态/.test(text)) return "固态电池";
  if (/钠离子|钠电池/.test(text)) return "钠离子电池";
  if (/储能电池|电化学储能|储能系统|储能项目|储能基地|储能产业/.test(text)) return "储能电池";
  if (/动力电池/.test(text)) return "动力电池";
  if (/锂电池|锂离子电池|锂电/.test(text)) return "锂电池";
  return "";
}

export function detectEventType(title: string, snippet: string): string {
  for (const source of [title, snippet]) {
    for (const event of eventPriority) {
      if (EVENT_SYNONYMS[event].some((kw) => source.includes(kw))) return event;
    }
  }
  return "";
}

export function extractInvestment(text: string): string {
  const withContext = text.match(
    /(?:总投资额?|投资额|投资总额|拟投资|计划投资|投资)(?:约|达|超|近|逾)?\s*([0-9]+(?:\.[0-9]+)?)\s*(亿|万亿)\s*(元|美元|人民币)?/
  );
  if (withContext) {
    return `${withContext[1]}${withContext[2]}${withContext[3] === "美元" ? "美元" : "元"}`;
  }
  const bare = text.match(/([0-9]+(?:\.[0-9]+)?)\s*亿元/);
  return bare ? `${bare[1]}亿元` : "";
}

export function extractCapacity(text: string): string {
  const gwh = text.match(/([0-9]+(?:\.[0-9]+)?)\s*(GWh|MWh|吉瓦时|兆瓦时)/i);
  if (gwh) {
    const unit = /m|兆/i.test(gwh[2]) ? "MWh" : "GWh";
    return `${gwh[1]}${unit}`;
  }
  const tons = text.match(/(?:年产|产能)(?:约|达)?\s*([0-9]+(?:\.[0-9]+)?)\s*万吨/);
  return tons ? `${tons[1]}万吨` : "";
}

export function extractLocation(text: string): string {
  for (const [city, province] of Object.entries(CITY_TO_PROVINCE)) {
    if (text.includes(city)) return `${province}·${city}`;
  }
  for (const province of CN_REGIONS) {
    if (text.includes(province)) return province;
  }
  return "";
}

export function extractCompany(title: string, snippet: string): string {
  for (const source of [title, snippet]) {
    for (const company of KNOWN_COMPANIES) {
      if (source.includes(company)) return company;
    }
  }
  const m = title.match(/([一-龥]{2,8}(?:股份|集团|新能源|科技|锂业|锂电|电池))/);
  return m ? m[1] : "";
}

export function extractProjectName(title: string, company: string, batteryType: string): string {
  const m = title.match(/([一-龥A-Za-z0-9·（）()一二三]{4,36}?(?:项目|基地|产业园|工厂|工程))/);
  if (m) return m[1];
  if (company && batteryType) return `${company}${batteryType}项目`;
  return title.length > 32 ? `${title.slice(0, 32)}…` : title;
}

/** Serper 返回的日期形如 "3 days ago" / "2 小时前" / "Feb 27, 2026"，统一为 YYYY-MM-DD */
export function normalizeDate(raw: string | undefined): string {
  if (!raw) return "";
  const rel = raw.match(/(\d+)\s*(小时|天|日|周|个月|hour|day|week|month)/i);
  if (rel) {
    const n = parseInt(rel[1], 10);
    const unit = rel[2].toLowerCase();
    const ms =
      unit.startsWith("hour") || unit === "小时"
        ? n * 3600e3
        : unit.startsWith("day") || unit === "天" || unit === "日"
          ? n * 86400e3
          : unit.startsWith("week") || unit === "周"
            ? n * 7 * 86400e3
            : n * 30 * 86400e3;
    return new Date(Date.now() - ms).toISOString().slice(0, 10);
  }
  const parsed = new Date(raw);
  return isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}

export interface RawNewsItem {
  title: string;
  link: string;
  snippet?: string;
  date?: string;
  source?: string;
}

export function extractRow(item: RawNewsItem): ProjectRow {
  const title = (item.title ?? "").trim();
  const snippet = (item.snippet ?? "").trim();
  const text = `${title} ${snippet}`;
  const company = extractCompany(title, snippet);
  const batteryType = detectBatteryType(text);
  return {
    projectName: extractProjectName(title, company, batteryType),
    company,
    location: extractLocation(text),
    batteryType,
    eventType: detectEventType(title, snippet),
    investment: extractInvestment(text),
    capacity: extractCapacity(text),
    date: normalizeDate(item.date),
    sourceUrl: item.link,
    sourceTitle: title,
    summary: snippet.length > 140 ? `${snippet.slice(0, 140)}…` : snippet,
  };
}
