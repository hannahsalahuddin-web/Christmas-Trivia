"use client";

import { useCallback, useEffect, useState } from "react";

export default function Admin() {
  const [phase, setPhase] = useState("loading"); // loading | login | ready
  const [rows, setRows] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/results", { cache: "no-store" });
      if (res.status === 401) { setPhase("login"); return; }
      const data = await res.json();
      setRows(data.rows || []);
      try {
        const r2 = await fetch("/api/admin/reveal", { cache: "no-store" });
        if (r2.ok) setRevealed(!!(await r2.json()).revealed);
      } catch {}
      setUpdated(new Date());
      setPhase("ready");
    } catch {
      setError("Could not load results.");
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (phase !== "ready") return;
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [phase, load]);

  async function login() {
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) { setPw(""); load(); } else setError("Wrong password.");
  }
  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setRows([]); setPhase("login");
  }
  async function reset() {
    if (!confirm("Delete ALL results? This cannot be undone.")) return;
    await fetch("/api/admin/reset", { method: "POST" });
    load();
  }
  async function remove(id, name) {
    if (!confirm(`Remove ${name}’s result?`)) return;
    await fetch(`/api/admin/results?id=${id}`, { method: "DELETE" });
    load();
  }
  async function toggleReveal() {
    const next = !revealed;
    setRevealed(next);
    await fetch("/api/admin/reveal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revealed: next }),
    });
    load();
  }
  function exportCsv() {
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = ["Rank,Name,Correct,Total,Seconds,Submitted"];
    rows.forEach((r, i) => lines.push([i + 1, esc(r.name), r.correct, r.total, Math.round(r.duration_ms / 1000), esc(new Date(r.created_at).toISOString())].join(",")));
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "trivia-results.csv";
    a.click();
  }

  if (phase === "loading") return <div className="card center">Loading…</div>;

  if (phase === "login") {
    return (
      <div className="card">
        <h2>Admin login</h2>
        {error && <div className="msg bad">{error}</div>}
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} placeholder="Admin password" autoComplete="current-password" />
        <div className="row"><button className="green" onClick={login} disabled={!pw}>Log in</button></div>
      </div>
    );
  }

  const tied = (a, b) => a && b && a.correct === b.correct && a.duration_ms === b.duration_ms;
  const pod = (i, cls, medal) => {
    const p = rows[i];
    if (!p) return null;
    const isTie = tied(p, rows[i - 1]) || tied(p, rows[i + 1]);
    return (
      <div className={`pod ${cls}`}>
        <div className="n">{p.name}</div>
        <div className="s">{p.correct}/{p.total} correct · {Math.round(p.duration_ms / 1000)}s{isTie && <><br /><span className="tie">exact tie</span></>}</div>
        <div className="blk">{medal}</div>
      </div>
    );
  };

  return (
    <>
      <div className="card center">
        <h2>🏆 Top Players</h2>
        {rows.length === 0 ? <p className="hint">No submissions yet.</p> : <div className="podium">{pod(1, "p2", "🥈")}{pod(0, "p1", "🥇")}{pod(2, "p3", "🥉")}</div>}
        <p className="hint">Ranked by correct answers, then fastest total time. {updated && `Updated ${updated.toLocaleTimeString()} (refreshes every 8s).`}</p>
      </div>
      <div className="card">
        <h2>Winners display</h2>
        <p className="hint" style={{ marginTop: 0 }}>
          The public page <b>/winners</b> stays on “announced shortly” until you reveal. When you click Reveal, the Top 3 appear there automatically (3rd, then 2nd, then 1st).
        </p>
        <div className="row" style={{ marginTop: 10 }}>
          <button className={revealed ? "alt" : "green"} onClick={toggleReveal}>{revealed ? "Hide winners" : "Reveal winners"}</button>
          <a className="linkbtn" href="/winners" target="_blank" rel="noreferrer">Open winners page</a>
        </div>
        <p className="hint">Status: {revealed ? "Winners are visible on /winners" : "Winners are hidden"}</p>
      </div>
      <div className="card">
        <h2>All results ({rows.length})</h2>
        <ol className="rank">
          {rows.map((r, i) => (
            <li key={r.id}>
              <span>{i + 1}. {r.name}</span>
              <span><b>{r.correct}/{r.total}</b> · {Math.round(r.duration_ms / 1000)}s <button className="x" title="Remove" onClick={() => remove(r.id, r.name)}>×</button></span>
            </li>
          ))}
        </ol>
        <div className="row" style={{ marginTop: 14 }}>
          <button className="alt" onClick={load}>Refresh</button>
          <button className="alt" onClick={exportCsv} disabled={!rows.length}>Export CSV</button>
          <button className="alt" onClick={reset} disabled={!rows.length}>Reset all</button>
          <button className="alt" onClick={logout}>Log out</button>
        </div>
      </div>
    </>
  );
}
