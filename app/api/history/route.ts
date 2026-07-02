import { db } from "@/lib/db";
import type { BriefingMeta, WeeklyCount } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const briefings = db
    .prepare(
      "SELECT id, created_at, week_key, title, project_count FROM briefings ORDER BY id DESC LIMIT 100"
    )
    .all() as BriefingMeta[];

  const weekly = db
    .prepare(
      "SELECT week_key AS week, COUNT(*) AS count FROM projects GROUP BY week_key ORDER BY week_key ASC"
    )
    .all() as WeeklyCount[];

  return Response.json({ briefings, weekly });
}
