import type { NextRequest } from "next/server";
import { db, getWeekKey } from "@/lib/db";
import { runSearch } from "@/lib/search";
import type { Filters, ProjectRow } from "@/lib/types";

export async function POST(req: NextRequest) {
  let filters: Filters;
  try {
    filters = (await req.json()) as Filters;
  } catch {
    return Response.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }

  try {
    const { rows, queries, mock } = await runSearch(filters);

    const info = db
      .prepare("INSERT INTO searches (params_json, result_count) VALUES (?, ?)")
      .run(JSON.stringify(filters), rows.length);
    const searchId = Number(info.lastInsertRowid);

    const weekKey = getWeekKey();
    const insert = db.prepare(`
      INSERT OR IGNORE INTO projects
        (search_id, week_key, project_name, company, location, battery_type,
         event_type, investment, capacity, date, source_url, source_title, summary)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const saveAll = db.transaction((items: ProjectRow[]) => {
      for (const r of items) {
        insert.run(
          searchId, weekKey, r.projectName, r.company, r.location, r.batteryType,
          r.eventType, r.investment, r.capacity, r.date, r.sourceUrl, r.sourceTitle, r.summary
        );
      }
    });
    saveAll(rows);

    return Response.json({ rows, queries, mock, searchId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "搜索失败";
    return Response.json({ error: message }, { status: 500 });
  }
}
