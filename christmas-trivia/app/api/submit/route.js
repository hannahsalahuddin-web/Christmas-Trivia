import { NextResponse } from "next/server";
import { getSql, ensureTable } from "../../../lib/db";
import { QUESTIONS, scoreAnswers } from "../../../lib/questions";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.replace(/\s+/g, " ").trim().slice(0, 30) : "";
  const answers = body.answers;
  if (!name) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (
    !Array.isArray(answers) ||
    answers.length !== QUESTIONS.length ||
    !answers.every((a) => Number.isInteger(a) && a >= -1 && a <= 3)
  ) {
    return NextResponse.json({ error: "Invalid answers." }, { status: 400 });
  }
  const duration = Math.max(0, Math.min(Math.round(Number(body.durationMs) || 0), 3600000));
  const correct = scoreAnswers(answers);
  const key = name.toLowerCase();

  try {
    await ensureTable();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO submissions (name, name_key, answers, correct, total, duration_ms)
      VALUES (${name}, ${key}, ${JSON.stringify(answers)}::jsonb, ${correct}, ${QUESTIONS.length}, ${duration})
      ON CONFLICT (name_key) DO NOTHING
      RETURNING id`;
    if (!rows.length) {
      return NextResponse.json(
        { error: "That name has already submitted. Please use a different name (for example, add your last initial)." },
        { status: 409 }
      );
    }
    return NextResponse.json({ id: rows[0].id });
  } catch (e) {
    console.error("submit failed", e);
    return NextResponse.json({ error: "Could not save your result. Please try again." }, { status: 500 });
  }
}
