"use client";

import { useEffect, useState } from "react";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function Winners() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let stop = false;
    async function load() {
      try {
        const res = await fetch("/api/winners", { cache: "no-store" });
        const json = await res.json();
        if (!stop) { setData(json); setErr(!res.ok); }
      } catch {
        if (!stop) setErr(true);
      }
    }
    load();
    const t = setInterval(load, 4000);
    return () => { stop = true; clearInterval(t); };
  }, []);

  if (!data) {
    return <div className="card center">{err ? "Can’t reach the game right now. Retrying…" : "Loading…"}</div>;
  }

  if (!data.revealed) {
    return (
      <div className="card center">
        <h2>🎁 The winners will be announced shortly</h2>
        <p className="hint">This page updates by itself. Keep it open.</p>
      </div>
    );
  }

  const top = data.top || [];
  if (!top.length) {
    return <div className="card center"><h2>No results yet</h2></div>;
  }

  const tied = (a, b) => a && b && a.correct === b.correct && a.duration_ms === b.duration_ms;
  // reveal order: 3rd, then 2nd, then 1st
  const delays = [3.2, 1.7, 0.2];
  const pod = (i, cls) => {
    const p = top[i];
    if (!p) return null;
    const isTie = tied(p, top[i - 1]) || tied(p, top[i + 1]);
    return (
      <div className={`pod ${cls}`} key={cls}>
        <div className="n winfade" style={{ animationDelay: `${delays[i] + 0.7}s`, fontSize: i === 0 ? "clamp(22px,5vw,36px)" : "clamp(18px,4vw,26px)" }}>
          {p.name}
        </div>
        <div className="s winfade" style={{ animationDelay: `${delays[i] + 0.9}s` }}>
          {p.correct}/{p.total} correct · {Math.round(p.duration_ms / 1000)}s
          {isTie && <><br /><span className="tie">tied score</span></>}
        </div>
        <div className="blk" style={{ animationDelay: `${delays[i]}s`, animationFillMode: "both" }}>{MEDALS[i]}</div>
      </div>
    );
  };

  return (
    <div className="card center">
      <style>{`.winfade{opacity:0;animation:winfade .8s ease-out forwards}@keyframes winfade{to{opacity:1}}`}</style>
      <h2>🎉 Trivia Winners 🎉</h2>
      <div className="podium">{pod(1, "p2")}{pod(0, "p1")}{pod(2, "p3")}</div>
      <p className="hint">Ranked by correct answers, then fastest total time.</p>
    </div>
  );
}
