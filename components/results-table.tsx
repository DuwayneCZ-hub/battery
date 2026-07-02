"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SectionHeader } from "@/components/section-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, ArrowUp, ArrowDown, Download, ExternalLink, FileSpreadsheet } from "lucide-react";
import type { ProjectRow } from "@/lib/types";

type SortKey =
  | "projectName"
  | "company"
  | "location"
  | "batteryType"
  | "eventType"
  | "investment"
  | "capacity"
  | "date";

const COLUMNS: { key: SortKey; label: string; width?: string; align?: "right" }[] = [
  { key: "projectName", label: "项目名称", width: "w-56" },
  { key: "company", label: "企业名称" },
  { key: "location", label: "地点" },
  { key: "batteryType", label: "电池类型" },
  { key: "eventType", label: "事件" },
  { key: "investment", label: "投资金额", align: "right" },
  { key: "capacity", label: "产能规模", align: "right" },
  { key: "date", label: "日期" },
];

// 功能色 = 项目生命周期阶段（规范：强调色仅作指示，不作装饰）
// 规划期（新建/签约）→ 蓝；建设期（开工/扩产）→ 橙；达产期（投产）→ 绿
const EVENT_DOT: Record<string, string> = {
  新建: "var(--accent-blue)",
  签约: "var(--accent-blue)",
  开工: "var(--accent-orange)",
  扩产: "var(--accent-orange)",
  投产: "var(--accent-green)",
};

const PAGE_SIZE = 10;

function numeric(value: string): number {
  const m = value.match(/[0-9]+(?:\.[0-9]+)?/);
  return m ? parseFloat(m[0]) : -1;
}

const EXPORT_HEADERS = [
  "项目名称", "企业名称", "地点", "电池类型", "事件类型",
  "投资金额", "产能规模", "日期", "来源链接", "摘要",
];

function toExportRows(rows: ProjectRow[]): string[][] {
  return rows.map((r) => [
    r.projectName, r.company, r.location, r.batteryType, r.eventType,
    r.investment, r.capacity, r.date, r.sourceUrl, r.summary,
  ]);
}

function exportCsv(rows: ProjectRow[]) {
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const lines = [EXPORT_HEADERS, ...toExportRows(rows)].map((cols) => cols.map(escape).join(","));
  // BOM 保证 Excel 打开中文不乱码
  const blob = new Blob([`﻿${lines.join("\n")}`], { type: "text/csv;charset=utf-8" });
  downloadBlob(blob, `锂电池项目情报_${new Date().toISOString().slice(0, 10)}.csv`);
}

async function exportExcel(rows: ProjectRow[]) {
  const XLSX = await import("xlsx");
  const sheet = XLSX.utils.aoa_to_sheet([EXPORT_HEADERS, ...toExportRows(rows)]);
  sheet["!cols"] = [28, 14, 12, 10, 8, 12, 10, 12, 40, 60].map((wch) => ({ wch }));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "项目情报");
  XLSX.writeFile(book, `锂电池项目情报_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ResultsTable({ rows }: { rows: ProjectRow[] }) {
  const [keyword, setKeyword] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const kw = keyword.trim();
    const base = kw
      ? rows.filter((r) =>
          [r.projectName, r.company, r.location, r.batteryType, r.eventType, r.summary, r.sourceTitle]
            .join(" ")
            .includes(kw)
        )
      : rows;
    const sorted = [...base].sort((a, b) => {
      let cmp: number;
      if (sortKey === "investment" || sortKey === "capacity") {
        cmp = numeric(a[sortKey]) - numeric(b[sortKey]);
      } else {
        cmp = (a[sortKey] || "").localeCompare(b[sortKey] || "", "zh-Hans-CN");
      }
      return sortAsc ? cmp : -cmp;
    });
    return sorted;
  }, [rows, keyword, sortKey, sortAsc]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(key !== "date");
    }
    setPage(1);
  }

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <SectionHeader
          label="Data"
          title="搜索结果"
          subtitle={`共 ${filtered.length} 条${keyword ? `（已过滤，总 ${rows.length} 条）` : ""}`}
        />
        <div className="flex items-center gap-2">
          <Input
            className="h-8 w-48"
            placeholder="表内搜索…"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => exportCsv(filtered)}>
            <Download /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportExcel(filtered)}>
            <FileSpreadsheet /> Excel
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {COLUMNS.map((col) => (
                  <TableHead key={col.key} className={col.width}>
                    <button
                      className={`inline-flex items-center gap-1 transition-colors duration-200 hover:text-primary ${col.align === "right" ? "w-full justify-end" : ""}`}
                      onClick={() => handleSort(col.key)}
                    >
                      {col.label}
                      {sortKey === col.key ? (
                        sortAsc ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                      ) : (
                        <ArrowUpDown className="size-3 opacity-40" />
                      )}
                    </button>
                  </TableHead>
                ))}
                <TableHead>来源</TableHead>
                <TableHead className="min-w-64">摘要</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length + 2} className="py-8 text-center text-muted-foreground">
                    没有符合条件的数据
                  </TableCell>
                </TableRow>
              )}
              {pageRows.map((r, i) => (
                <TableRow key={`${r.sourceUrl}-${i}`}>
                  <TableCell className="max-w-56 truncate font-medium" title={r.projectName}>
                    {r.projectName || "—"}
                  </TableCell>
                  <TableCell>{r.company || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">{r.location || "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{r.batteryType || "—"}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
                      <span
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ background: EVENT_DOT[r.eventType] ?? "var(--muted-foreground)" }}
                      />
                      {r.eventType || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{r.investment || "—"}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{r.capacity || "—"}</TableCell>
                  <TableCell className="tabular-nums whitespace-nowrap text-muted-foreground">{r.date || "—"}</TableCell>
                  <TableCell>
                    <a
                      href={r.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                      title={r.sourceTitle}
                    >
                      原文 <ExternalLink className="size-3" />
                    </a>
                  </TableCell>
                  <TableCell className="max-w-96 truncate text-muted-foreground" title={r.summary}>
                    {r.summary || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {pageCount > 1 && (
          <div className="mt-3 flex items-center justify-end gap-2 text-sm">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}
            >
              上一页
            </Button>
            <span className="text-muted-foreground">
              第 {currentPage} / {pageCount} 页
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              下一页
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
