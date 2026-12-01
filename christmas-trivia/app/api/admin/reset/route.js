import { NextResponse } from "next/server";
import { getSql, ensureTable } from "../../../../lib/db";
import { isAdmin } from "../../../../lib/auth";
import { setRevealed } from "../../../../lib/settings";

export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTable();
  const sql = getSql();
  await sql`DELETE FROM submissions`;
  await setRevealed(false); // hide the winners page again for the next game
  return NextResponse.json({ ok: true });
}
