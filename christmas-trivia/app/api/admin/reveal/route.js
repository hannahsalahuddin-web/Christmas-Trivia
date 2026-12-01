import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/auth";
import { getRevealed, setRevealed } from "../../../../lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ revealed: await getRevealed() });
}

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body = {};
  try { body = await req.json(); } catch {}
  await setRevealed(!!body.revealed);
  return NextResponse.json({ revealed: !!body.revealed });
}
