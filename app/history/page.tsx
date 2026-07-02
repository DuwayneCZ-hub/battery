"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SectionHeader } from "@/components/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendChart } from "@/components/trend-chart";
import { MarkdownReport } from "@/components/markdown-report";
import type { BriefingMeta, WeeklyCount } from "@/lib/types";

interface BriefingDetail extends BriefingMeta {
  content_md: string;
}

export default function HistoryPage() {
  const [briefings, setBriefings] = useState<BriefingMeta[]>([]);
  const [weekly, setWeekly] = useState<WeeklyCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<BriefingDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/history")
      .then((res) => res.json())
      .then((data) => {
        setBriefings(data.briefings ?? []);
        setWeekly(data.weekly ?? []);
      })
      .catch(() => setError("加载历史数据失败"))
      .finally(() => setLoading(false));
  }, []);

  async function openBriefing(id: number) {
    setError("");
    try {
      const res = await fetch(`/api/history/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "加载失败");
      setSelected(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "加载失败");
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <SectionHeader label="Trend" title="每周项目数量趋势" />
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-64 w-full" /> : <TrendChart data={weekly} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionHeader label="Archive" title="历史简报" />
        </CardHeader>
        <CardContent>
          {error && <p className="mb-3 text-sm text-destructive">{error}</p>}
          {loading && <Skeleton className="h-24 w-full" />}
          {!loading && briefings.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              还没有生成过简报。在「情报搜索」页搜索后点击「生成简报」即可自动存档。
            </p>
          )}
          <ul className="divide-y">
            {briefings.map((b) => (
              <li key={b.id}>
                <button
                  className={`flex w-full flex-wrap items-center justify-between gap-2 px-2 py-3 text-left text-sm hover:bg-muted/50 ${selected?.id === b.id ? "bg-muted/50" : ""}`}
                  onClick={() => openBriefing(b.id)}
                >
                  <span className="font-medium">{b.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {b.project_count} 条数据 · 生成于 {b.created_at}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {selected && (
        <Card>
          <CardHeader>
            <SectionHeader label="Report" title="简报详情" />
          </CardHeader>
          <CardContent>
            <MarkdownReport
              title={`${selected.title}（${selected.created_at.slice(0, 10)}）`}
              markdown={selected.content_md}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
