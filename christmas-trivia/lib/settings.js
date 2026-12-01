import { getSql, ensureTable } from "./db";

let ready;
async function ensureSettings() {
  if (!ready) {
    ready = (async () => {
      await ensureTable();
      const sql = getSql();
      await sql`CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text NOT NULL)`;
    })().catch((e) => {
      ready = undefined;
      throw e;
    });
  }
  return ready;
}

// Whether the host has chosen to show the winners on the public /winners page.
export async function getRevealed() {
  await ensureSettings();
  const sql = getSql();
  const rows = await sql`SELECT value FROM settings WHERE key = 'winners_revealed'`;
  return rows.length > 0 && rows[0].value === "true";
}

export async function setRevealed(value) {
  await ensureSettings();
  const sql = getSql();
  if (value) {
    await sql`INSERT INTO settings (key, value) VALUES ('winners_revealed', 'true')
              ON CONFLICT (key) DO UPDATE SET value = 'true'`;
  } else {
    await sql`DELETE FROM settings WHERE key = 'winners_revealed'`;
  }
}
