import { NextResponse } from "next/server";
import { getSql, ensureTable } from "../../../../lib/db";
import { isAdmin } from "../../../../lib/auth";

export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTable();
  const sql = getSql();
  await sql`DELETE FROM submissions`;
  return NextResponse.json({ ok: true });
}
