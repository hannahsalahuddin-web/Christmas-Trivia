"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const L = ["A", "B", "C", "D"];
const TIME = 20; // seconds per question
const KEY = "trivia_progress_v1";

// Progress is saved in the browser (localStorage) so a refresh resumes the game.
function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && typeof p.name === "string" && Array.isArray(p.answers)) return p;
  } catch {}
  return null;
}
function saveProgress(p) {
  try {
    if (p) localStorage.setItem(KEY, JSON.stringify(p));
    else localStorage.removeItem(KEY);
  } catch {}
}
const cleanName = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 30);

export default function Game({ questions }) {
  const router = useRouter();
  const N = questions.length;

  const [hydrated, setHydrated] = useState(false);
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [prevId, setPrevId] = useState(null);
  const [left, setLeft] = useState(TIME);

  const startedAt = useRef(0); // when the player began (for total time)
  const deadline = useRef(0); // absolute time the current question ends
  const lock = useRef(false);
  const submitting = useRef(false);

  const i = answers.length; // index of the current question

  async function submit(n, all, t0) {
    if (submitting.current) return;
    submitting.current = true;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: n, answers: all, durationMs: Date.now() - t0 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save your result.");
      try { localStorage.setItem("trivia_result_id", data.id); } catch {}
      saveProgress(null); // finished: clear saved progress
      router.push(`/result/${data.id}`);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    } finally {
      submitting.current = false;
    }
  }

  // Restore saved name and progress after a refresh.
  useEffect(() => {
    let id = null;
    let nm = "";
    try {
      id = localStorage.getItem("trivia_result_id");
      nm = localStorage.getItem("trivia_name") || "";
    } catch {}
    setPrevId(id);
    setName(nm);

    const p = loadProgress();
    if (p) {
      const saved = p.answers.slice(0, N).map((a) => (Number.isInteger(a) && a >= -1 && a <= 3 ? a : -1));
      setName(p.name);
      setAnswers(saved);
      startedAt.current = Number(p.startedAt) || Date.now();
      deadline.current = Number(p.deadline) || Date.now() + TIME * 1000;
      setStarted(true);
      // Finished all questions but the result never saved: save it now.
      if (saved.length >= N) submit(p.name, saved, startedAt.current);
    }
    setHydrated(true);
  }, []);

  function start() {
    const n = cleanName(name);
    if (!n) return;
    try { localStorage.setItem("trivia_name", n); } catch {}
    setName(n);
    setError("");
    setAnswers([]);
    startedAt.current = Date.now();
    deadline.current = Date.now() + TIME * 1000;
    setLeft(TIME);
    saveProgress({ name: n, answers: [], startedAt: startedAt.current, deadline: deadline.current });
    setStarted(true);
  }

  function pick(k) {
    if (lock.current || saving || !started || answers.length >= N) return;
    lock.current = true;
    setTimeout(() => (lock.current = false), 250);
    const next = [...answers, k];
    setAnswers(next);
    if (next.length >= N) {
      deadline.current = 0;
      saveProgress({ name, answers: next, startedAt: startedAt.current, deadline: 0 });
      submit(name, next, startedAt.current);
    } else {
      deadline.current = Date.now() + TIME * 1000; // next question gets a fresh 20 seconds
      setLeft(TIME);
      saveProgress({ name, answers: next, startedAt: startedAt.current, deadline: deadline.current });
    }
  }

  function retrySave() {
    const n = cleanName(name);
    if (!n) return;
    try { localStorage.setItem("trivia_name", n); } catch {}
    setName(n);
    saveProgress({ name: n, answers, startedAt: startedAt.current, deadline: 0 });
    submit(n, answers, startedAt.current);
  }

  // Keyboard shortcuts A-D.
  useEffect(() => {
    if (!started || saving || answers.length >= N) return;
    const onKey = (e) => {
      if (e.target && e.target.tagName === "INPUT") return;
      const k = L.indexOf((e.key || "").toUpperCase());
      if (k >= 0) pick(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Countdown. It follows the saved absolute deadline, so a refresh continues
  // from the remaining time instead of restarting. If time ran out while the
  // page was closed, that question is skipped.
  useEffect(() => {
    if (!started || saving || answers.length >= N) return;
    const tick = () => {
      const r = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(Math.min(r, TIME));
      if (r <= 0) {
        clearInterval(timer);
        pick(-1);
      }
    };
    const timer = setInterval(tick, 200);
    tick();
    return () => clearInterval(timer);
  }, [started, saving, answers.length]);

  if (!hydrated) return <div className="card center">Loading…</div>;

  if (!started) {
    return (
      <div className="card">
        <h2>Join the game 🎅</h2>
        <p className="hint">
          {N} multiple-choice questions, {TIME} seconds each. Type your name and answer before the timer runs out. Unanswered questions count as wrong. Your result is saved when you finish. If you refresh, you’ll pick up where you left off.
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

  if (answers.length >= N) {
    return (
      <div className="card center">
        <h2>{saving ? "Saving your result…" : "Almost there"}</h2>
        {error && (
          <>
            <div className="msg bad">{error}</div>
            <p className="hint">Your answers are saved on this device. If the name is already taken, change it and try again.</p>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="Your name" />
            <button onClick={retrySave} disabled={!name.trim()}>Try again</button>
          </>
        )}
      </div>
    );
  }

  const q = questions[i];
  return (
    <div className="card">
      <div className="prog">
        <span>Question {i + 1} of {N}</span>
        <span className={left <= 5 ? "late" : ""}>⏱ {left}s</span>
      </div>
      <div className="timer"><div className={left <= 5 ? "late" : ""} style={{ width: `${(left / TIME) * 100}%` }} /></div>
      <div className="bar"><div style={{ width: `${(i / N) * 100}%` }} /></div>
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
