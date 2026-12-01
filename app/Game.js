"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const L = ["A", "B", "C", "D"];
const TIME = 20; // seconds per question

export default function Game({ questions }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [prevId, setPrevId] = useState(null);
  const startedAt = useRef(0);
  const lock = useRef(false);
  const deadline = useRef(0);
  const [left, setLeft] = useState(TIME);

  useEffect(() => {
    try {
      setPrevId(localStorage.getItem("trivia_result_id"));
      setName(localStorage.getItem("trivia_name") || "");
    } catch {}
  }, []);

  function start() {
    const n = name.replace(/\s+/g, " ").trim().slice(0, 30);
    if (!n) return;
    try { localStorage.setItem("trivia_name", n); } catch {}
    setName(n);
    setError("");
    startedAt.current = Date.now();
    setStarted(true);
  }

  async function submit(all) {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, answers: all, durationMs: Date.now() - startedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save your result.");
      try { localStorage.setItem("trivia_result_id", data.id); } catch {}
      router.push(`/result/${data.id}`);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  function pick(k) {
    if (lock.current || saving) return;
    lock.current = true;
    setTimeout(() => (lock.current = false), 250);
    const next = [...answers, k];
    setAnswers(next);
    if (next.length >= questions.length) submit(next);
    else setI(next.length);
  }

  useEffect(() => {
    if (!started || saving || answers.length >= questions.length) return;
    const onKey = (e) => {
      if (e.target && e.target.tagName === "INPUT") return;
      const k = L.indexOf((e.key || "").toUpperCase());
      if (k >= 0) pick(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // 20-second countdown for each question. When it hits zero the question is skipped (counted as unanswered).
  useEffect(() => {
    if (!started || saving || answers.length >= questions.length) return;
    deadline.current = Date.now() + TIME * 1000;
    setLeft(TIME);
    const t = setInterval(() => {
      const r = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(r);
      if (r <= 0) {
        clearInterval(t);
        pick(-1);
      }
    }, 200);
    return () => clearInterval(t);
  }, [started, saving, answers.length]);

  if (!started) {
    return (
      <div className="card">
        <h2>Join the game 🎅</h2>
        <p className="hint">
          {questions.length} multiple-choice questions, {TIME} seconds each. Type your name and answer before the timer runs out. Unanswered questions count as wrong. Your result is saved when you finish. Please don’t refresh mid-game.
        </p>
        {error && <div className="msg bad">{error}</div>}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && start()}
          placeholder="Your name"
          maxLength={30}
          autoComplete="off"
        />
        <div className="row">
          <button className="green" onClick={start} disabled={!name.trim()}>Start</button>
          {prevId && <a className="linkbtn" href={`/result/${prevId}`}>View my last result</a>}
        </div>
      </div>
    );
  }

  if (answers.length >= questions.length) {
    return (
      <div className="card center">
        <h2>{saving ? "Saving your result…" : "Almost there"}</h2>
        {error && (
          <>
            <div className="msg bad">{error}</div>
            <button onClick={() => submit(answers)}>Try again</button>
          </>
        )}
      </div>
    );
  }

  const q = questions[i];
  return (
    <div className="card">
      <div className="prog"><span>Question {i + 1} of {questions.length}</span><span className={left <= 5 ? "late" : ""}>⏱ {left}s</span></div>
      <div className="timer"><div className={left <= 5 ? "late" : ""} style={{ width: `${(left / TIME) * 100}%` }} /></div>
      <div className="bar"><div style={{ width: `${(i / questions.length) * 100}%` }} /></div>
      <p className="q">{q.q}</p>
      <div className="opts">
        {q.o.map((t, k) => (
          <button key={k} className="opt" onClick={() => pick(k)}>
            <span>{L[k]}</span>{t}
          </button>
        ))}
      </div>
      <p className="hint">Tap an answer (or press A, B, C, D). Answers lock once tapped. Playing as {name}.</p>
    </div>
  );
}
