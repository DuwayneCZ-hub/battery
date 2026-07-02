import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const briefing = db
    .prepare(
      "SELECT id, created_at, week_key, title, filters_json, content_md, project_count FROM briefings WHERE id = ?"
    )
    .get(Number(id));

  if (!briefing) {
    return Response.json({ error: "简报不存在" }, { status: 404 });
  }
  return Response.json(briefing);
}
