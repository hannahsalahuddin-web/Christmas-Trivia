import { NextResponse } from "next/server";
import { getSql, ensureTable } from "../../../../lib/db";
import { isAdmin } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, correct, total, duration_ms, created_at
    FROM submissions
    ORDER BY correct DESC, duration_ms ASC, created_at ASC`;
  return NextResponse.json({ rows });
}

export async function DELETE(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  await ensureTable();
  const sql = getSql();
  await sql`DELETE FROM submissions WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
