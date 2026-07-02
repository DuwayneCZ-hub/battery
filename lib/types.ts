// 客户端/服务端共享的类型与常量

export const BATTERY_TYPES = [
  "锂电池",
  "动力电池",
  "储能电池",
  "钠离子电池",
  "固态电池",
] as const;
export type BatteryType = (typeof BATTERY_TYPES)[number];

export const EVENT_TYPES = ["新建", "签约", "开工", "投产", "扩产"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

// 仅中国大陆省级行政区
export const CN_REGIONS = [
  "广东",
  "江苏",
  "浙江",
  "福建",
  "四川",
  "湖北",
  "湖南",
  "安徽",
  "江西",
  "河南",
  "山东",
  "河北",
  "山西",
  "陕西",
  "辽宁",
  "吉林",
  "黑龙江",
  "内蒙古",
  "广西",
  "云南",
  "贵州",
  "重庆",
  "北京",
  "上海",
  "天津",
  "青海",
  "甘肃",
  "宁夏",
  "新疆",
  "西藏",
  "海南",
] as const;

export type TimeRange = "7d" | "14d" | "30d" | "custom";

export interface Filters {
  regions: string[];
  batteryTypes: BatteryType[];
  eventTypes: EventType[];
  timeRange: TimeRange;
  dateFrom?: string; // YYYY-MM-DD，timeRange 为 custom 时使用
  dateTo?: string;
  extraKeywords?: string;
}

export const DEFAULT_FILTERS: Filters = {
  regions: [],
  batteryTypes: ["锂电池", "动力电池", "储能电池"],
  eventTypes: ["新建", "签约", "开工"],
  timeRange: "7d",
  extraKeywords: "",
};

export interface ProjectRow {
  id?: number;
  projectName: string;
  company: string;
  location: string;
  batteryType: string;
  eventType: string;
  investment: string;
  capacity: string;
  date: string;
  sourceUrl: string;
  sourceTitle: string;
  summary: string;
}

export interface SearchResponse {
  rows: ProjectRow[];
  queries: string[];
  mock: boolean;
  searchId: number;
}

export interface BriefingMeta {
  id: number;
  created_at: string;
  week_key: string;
  title: string;
  project_count: number;
}

export interface WeeklyCount {
  week: string;
  count: number;
}
