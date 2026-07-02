"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { SectionHeader } from "@/components/section-header";
import { Input } from "@/components/ui/input";
import { Search, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import {
  BATTERY_TYPES,
  EVENT_TYPES,
  CN_REGIONS,
  type BatteryType,
  type EventType,
  type Filters,
  type TimeRange,
} from "@/lib/types";

const TIME_RANGES: { value: TimeRange; label: string }[] = [
  { value: "7d", label: "过去 7 天" },
  { value: "14d", label: "过去 14 天" },
  { value: "30d", label: "过去 30 天" },
  { value: "custom", label: "自定义" },
];

interface FilterPanelProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onSearch: () => void;
  loading: boolean;
}

function toggleItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function FilterPanel({ filters, onChange, onSearch, loading }: FilterPanelProps) {
  const [showRegions, setShowRegions] = useState(false);

  return (
    <Card>
      <CardHeader>
        <SectionHeader label="Filter" title="筛选条件" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="section-label w-20 shrink-0 leading-5">电池类型</span>
          {BATTERY_TYPES.map((bt) => (
            <label key={bt} className="flex cursor-pointer items-center gap-1.5 text-sm">
              <Checkbox
                checked={filters.batteryTypes.includes(bt)}
                onCheckedChange={() =>
                  onChange({ ...filters, batteryTypes: toggleItem(filters.batteryTypes, bt) as BatteryType[] })
                }
              />
              {bt}
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="section-label w-20 shrink-0 leading-5">事件类型</span>
          {EVENT_TYPES.map((et) => (
            <label key={et} className="flex cursor-pointer items-center gap-1.5 text-sm">
              <Checkbox
                checked={filters.eventTypes.includes(et)}
                onCheckedChange={() =>
                  onChange({ ...filters, eventTypes: toggleItem(filters.eventTypes, et) as EventType[] })
                }
              />
              {et}
            </label>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-label w-20 shrink-0 leading-5">地域</span>
            <Button variant="outline" size="sm" onClick={() => setShowRegions((v) => !v)}>
              {filters.regions.length ? `已选 ${filters.regions.length} 个省份` : "全国（点击选择省份）"}
              {showRegions ? <ChevronUp /> : <ChevronDown />}
            </Button>
            {filters.regions.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => onChange({ ...filters, regions: [] })}>
                清空
              </Button>
            )}
          </div>
          {showRegions && (
            <div className="ml-20 grid grid-cols-4 gap-x-4 gap-y-2 rounded-md border bg-muted/30 p-3 sm:grid-cols-6 lg:grid-cols-8">
              {CN_REGIONS.map((region) => (
                <label key={region} className="flex cursor-pointer items-center gap-1.5 text-sm">
                  <Checkbox
                    checked={filters.regions.includes(region)}
                    onCheckedChange={() =>
                      onChange({ ...filters, regions: toggleItem(filters.regions, region) })
                    }
                  />
                  {region}
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="section-label w-20 shrink-0 leading-5">时间范围</span>
          {TIME_RANGES.map((tr) => (
            <Button
              key={tr.value}
              variant={filters.timeRange === tr.value ? "default" : "outline"}
              size="sm"
              onClick={() => onChange({ ...filters, timeRange: tr.value })}
            >
              {tr.label}
            </Button>
          ))}
          {filters.timeRange === "custom" && (
            <div className="flex items-center gap-2">
              <Input
                type="date"
                className="h-8 w-36"
                value={filters.dateFrom ?? ""}
                onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
              />
              <span className="text-sm text-muted-foreground">至</span>
              <Input
                type="date"
                className="h-8 w-36"
                value={filters.dateTo ?? ""}
                onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="section-label w-20 shrink-0 leading-5">补充关键词</span>
          <Input
            className="h-8 max-w-xs"
            placeholder="如：产业园、一体化基地…"
            value={filters.extraKeywords ?? ""}
            onChange={(e) => onChange({ ...filters, extraKeywords: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !loading) onSearch();
            }}
          />
          <Button onClick={onSearch} disabled={loading} className="ml-auto">
            {loading ? <Loader2 className="animate-spin" /> : <Search />}
            {loading ? "搜索中…" : "开始搜索"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
