import { BATTERY_TYPES, EVENT_TYPES, type Filters } from "./types";

/** 事件类型同义词，用于从新闻标题/摘要中识别事件 */
export const EVENT_SYNONYMS: Record<string, string[]> = {
  投产: ["投产", "量产", "下线", "竣工", "投运", "达产"],
  开工: ["开工", "奠基", "动工", "开建", "破土"],
  签约: ["签约", "签署", "落户", "合作协议", "战略合作"],
  扩产: ["扩产", "扩建", "增资", "二期", "三期", "扩能"],
  新建: ["新建", "落地", "备案", "规划", "拟建", "拟投建", "投建", "建设"],
};

/**
 * 根据筛选条件组合搜索关键词。
 * 组合维度：电池类型 × 事件类型 × 地域（仅中国大陆省份），
 * 全组合可能爆炸，超出上限时在组合空间内均匀采样。
 */
export function buildQueries(filters: Filters, maxQueries = 12): string[] {
  const bts = filters.batteryTypes.length ? filters.batteryTypes : [...BATTERY_TYPES];
  const ets = filters.eventTypes.length ? filters.eventTypes : [...EVENT_TYPES];
  const regions = filters.regions;
  const extra = (filters.extraKeywords ?? "").trim();

  const combos: string[] = [];
  if (regions.length) {
    for (const region of regions) {
      for (const bt of bts) {
        for (const et of ets) {
          combos.push(`${bt} ${et} 项目 ${region}`);
        }
      }
    }
  } else {
    for (const bt of bts) {
      for (const et of ets) {
        combos.push(`${bt} ${et} 项目`);
      }
    }
  }

  let picked = combos;
  if (combos.length > maxQueries) {
    picked = [];
    const step = combos.length / maxQueries;
    for (let i = 0; i < maxQueries; i++) {
      picked.push(combos[Math.floor(i * step)]);
    }
  }

  return picked.map((q) => (extra ? `${q} ${extra}` : q));
}
