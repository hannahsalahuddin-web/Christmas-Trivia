import { neon } from "@neondatabase/serverless";

let sql;
let ready;

export function getSql() {
  if (!sql) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    sql = neon(process.env.DATABASE_URL);
  }
  return sql;
}

// Creates the table the first time the app touches the database.
export function ensureTable() {
  if (!ready) {
    const q = getSql();
    ready = q`
      CREATE TABLE IF NOT EXISTS submissions (
        id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name        text NOT NULL,
        name_key    text NOT NULL UNIQUE,
        answers     jsonb NOT NULL,
        correct     int  NOT NULL,
        total       int  NOT NULL,
        duration_ms int  NOT NULL,
        created_at  timestamptz NOT NULL DEFAULT now()
      )`.catch((e) => {
      ready = undefined;
      throw e;
    });
  }
  return ready;
}
