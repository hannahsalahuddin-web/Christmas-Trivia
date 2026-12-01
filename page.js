import Link from "next/link";
import { notFound } from "next/navigation";
import { getSql, ensureTable } from "../../../lib/db";
import { QUESTIONS } from "../../../lib/questions";

export const dynamic = "force-dynamic";
const L = ["A", "B", "C", "D"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ResultPage({ params }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  await ensureTable();
  const sql = getSql();
  const rows = await sql`SELECT name, answers, correct, total, duration_ms FROM submissions WHERE id = ${id}`;
  if (!rows.length) notFound();
  const r = rows[0];
  const answers = Array.isArray(r.answers) ? r.answers : [];
  const showAnswers = process.env.SHOW_ANSWERS !== "false";
  const secs = Math.round(r.duration_ms / 1000);

  return (
    <>
      <div className="card center">
        <h2>🎉 Well done, {r.name}!</h2>
        <p className="big">{r.correct} / {r.total}</p>
        <p className="hint">correct answers · finished in {secs} seconds</p>
        <p className="hint">Your result has been saved. The host will announce the top players.</p>
      </div>
      <div className="card">
        <h2>Your answers</h2>
        <div className="review">
          {QUESTIONS.map((q, i) => {
            const ok = answers[i] === q.a;
            return (
              <div key={i}>
                {ok ? "✅" : "❌"} <b>{i + 1}.</b> {q.q}
                <br />{answers[i] >= 0 && answers[i] <= 3 ? <>Your answer: {L[answers[i]]} – {q.o[answers[i]]}</> : <>No answer (time ran out)</>}
                {showAnswers && !ok && (<><br />Correct: {L[q.a]} – {q.o[q.a]}</>)}
              </div>
            );
          })}
        </div>
      </div>
      <div className="foot"><Link href="/">← Back to start</Link></div>
    </>
  );
}
