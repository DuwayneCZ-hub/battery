"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SectionHeader } from "@/components/section-header";
import { Loader2, Sparkles } from "lucide-react";
import { MarkdownReport } from "@/components/markdown-report";
import type { Filters, ProjectRow } from "@/lib/types";

interface BriefingPanelProps {
  rows: ProjectRow[];
  filters: Filters;
}

export function BriefingPanel({ rows, filters }: BriefingPanelProps) {
  const [markdown, setMarkdown] = useState("");
  const [title, setTitle] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, filters }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `生成失败（${res.status}）`);
      setMarkdown(data.markdown);
      setTitle(data.title);
    } catch (e) {
      setError(e instanceof Error ? e.message : "简报生成失败");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <SectionHeader label="AI Briefing" title="AI 简报" />
        <Button onClick={handleGenerate} disabled={generating || rows.length === 0}>
          {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {generating ? "Claude 正在撰写…" : markdown ? "重新生成简报" : "生成简报"}
        </Button>
      </CardHeader>
      <CardContent>
        {error && (
          <p className="mb-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {!markdown && !error && (
          <p className="text-sm text-muted-foreground">
            基于当前筛选后的 {rows.length} 条数据，调用 Claude（claude-sonnet-4-6）生成本周行业简报：
            本周概览、重点项目点评、地域热度、趋势观察与数据附表。生成结果自动存档。
          </p>
        )}
        {markdown && <MarkdownReport title={title} markdown={markdown} />}
      </CardContent>
    </Card>
  );
}
