import { NextResponse } from "next/server";
import { getSql, ensureTable } from "../../../lib/db";
import { getRevealed } from "../../../lib/settings";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

// Public. Returns nothing until the host clicks "Reveal winners" in /admin.
export async function GET() {
  try {
    const revealed = await getRevealed();
    if (!revealed) return NextResponse.json({ revealed: false }, { headers: NO_STORE });
    await ensureTable();
    const sql = getSql();
    const top = await sql`
      SELECT name, correct, total, duration_ms
      FROM submissions
      ORDER BY correct DESC, duration_ms ASC, created_at ASC
      LIMIT 3`;
    return NextResponse.json({ revealed: true, top }, { headers: NO_STORE });
  } catch (e) {
    console.error("winners failed", e);
    return NextResponse.json({ error: "unavailable" }, { status: 500, headers: NO_STORE });
  }
}
