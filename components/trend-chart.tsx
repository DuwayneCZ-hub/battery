"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeeklyCount } from "@/lib/types";

export function TrendChart({ data }: { data: WeeklyCount[] }) {
  if (!data.length) {
    return <p className="py-8 text-center text-sm text-muted-foreground">暂无数据，先在“情报搜索”页执行一次搜索吧</p>;
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -16 }}>
          {/* 网格线用材质灰、细线（规范：background patterns 用最细线宽） */}
          <CartesianGrid stroke="var(--border)" strokeWidth={0.5} vertical={false} />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => [`${value} 个项目`, "入库数量"]}
            labelFormatter={(label) => `周：${label}`}
            contentStyle={{
              borderRadius: 4,
              border: "1px solid var(--border)",
              background: "var(--card)",
              fontSize: 12,
            }}
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke="var(--accent-orange)"
            strokeWidth={2}
            dot={{ r: 2.5, fill: "var(--accent-orange)", strokeWidth: 0 }}
            activeDot={{ r: 4.5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
