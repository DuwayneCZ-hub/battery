"use client";

import { useState } from "react";
import { FilterPanel } from "@/components/filter-panel";
import { ResultsTable } from "@/components/results-table";
import { BriefingPanel } from "@/components/briefing-panel";
import { DEFAULT_FILTERS, type Filters, type ProjectRow, type SearchResponse } from "@/lib/types";

export default function HomePage() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [rows, setRows] = useState<ProjectRow[]>([]);
  const [queries, setQueries] = useState<string[]>([]);
  const [mock, setMock] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function handleSearch() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filters),
      });
      const data = (await res.json()) as SearchResponse & { error?: string };
      if (!res.ok) throw new Error(data.error ?? `搜索失败（${res.status}）`);
      setRows(data.rows);
      setQueries(data.queries);
      setMock(data.mock);
      setSearched(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "搜索失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <FilterPanel filters={filters} onChange={setFilters} onSearch={handleSearch} loading={loading} />

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {mock && searched && (
        <p className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-foreground">
          <span className="mr-1.5 inline-block size-1.5 rounded-full bg-primary align-middle" />
          未配置 SERPER_API_KEY，当前展示的是<strong>演示数据</strong>。在 .env.local 中填写密钥并重启后即可搜索真实新闻。
        </p>
      )}

      {searched && queries.length > 0 && (
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer select-none">本次搜索使用的 {queries.length} 组关键词</summary>
          <p className="mt-1 leading-6">{queries.join("　|　")}</p>
        </details>
      )}

      {searched && <ResultsTable rows={rows} />}
      {searched && rows.length > 0 && <BriefingPanel rows={rows} filters={filters} />}

      {!searched && (
        <div className="rounded-md border border-dashed px-6 py-20">
          <span className="section-label text-center">Getting Started</span>
          <p className="mx-auto mt-3 max-w-md text-center text-sm leading-6 text-muted-foreground">
            设定筛选条件后点击「开始搜索」，
            <br />
            自动聚合中国大陆锂电池 / 动力电池 / 储能电池新建项目情报
          </p>
        </div>
      )}
    </div>
  );
}
