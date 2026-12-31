// End-to-end tests in one command: bun run test:e2e
// 1. Separate test database ursa_e2e on the same Postgres (working database is untouched):
//    created if missing, ursa schema is recreated from scratch, then migrations and fictitious seed data.
// 2. App served on http://127.0.0.1:3100 with this database and a fictitious password.
// 3. Fetch checks and WebKit (Playwright) screen tests at 390 px width, one file after another.
//    Every file starts from the same seed data, so no file depends on what another one left (#815).
// Only some files: bun run test:e2e timer task-sheet — by a part of the name, in the given order.
// Against an already running app: E2E_URL=http://127.0.0.1:3000 bun run test:e2e — database and server are left untouched.
// The files then share that database and are not isolated from each other.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import postgres from "postgres";

const TEST_DB = "ursa_e2e";
const PORT = 3100;
const PASSWORD = "ursa-e2e-password";
// Fictitious secret for agent connection tests only.
const AUTH_SECRET = "ursa-e2e-auth-secret-not-a-real-one-0000";

async function main() {
  const files = testFiles(process.argv.slice(2));
  if (process.env.E2E_URL) return runTests(files, process.env.E2E_URL, process.env);

  const base = process.env.DATABASE_URL;
  if (!base) throw new Error("DATABASE_URL is not set: copy .env.example to .env");
  const url = new URL(base);
  url.pathname = "/" + TEST_DB;
  const testUrl = url.toString();

  // Database is created once; recreate only the ursa schema and only inside the test database.
  const admin = postgres(base, { max: 1, onnotice: () => {} });
  const [found] = await admin`select 1 from pg_database where datname = ${TEST_DB}`;
  if (!found) await admin.unsafe(`create database ${TEST_DB}`);
  await admin.end();
  const test = postgres(testUrl, { max: 1, onnotice: () => {} });
  await test.unsafe("drop schema if exists ursa cascade");

  const mailDir = mkdtempSync(join(tmpdir(), "ursa-e2e-mail-"));
  const mailFile = join(mailDir, "mail.jsonl");
  const env = {
    ...process.env,
    DATABASE_URL: testUrl,
    URSA_PASSWORD: PASSWORD,
    URSA_AUTH_SECRET: AUTH_SECRET,
    URSA_URL: `http://127.0.0.1:${PORT}`,
    URSA_MAIL_CAPTURE_FILE: mailFile,
  };
  await run(["bun", "run", "db:migrate"], env);

  const server = Bun.spawn(
    ["bun", "--bun", "vite", "dev", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    { env, stdout: "ignore", stderr: "inherit" },
  );
  const origin = `http://127.0.0.1:${PORT}`;
  try {
    await waitFor(origin + "/login");
    const failed: string[] = [];
    for (const file of files) {
      console.log(`\n${file}`);
      await reseed(test, env);
      if ((await runTests([file], origin, env)) === 0) continue;
      failed.push(file);
      await printTasks(test, file);
    }
    console.log(`\n${files.length - failed.length} of ${files.length} test files passed`);
    for (const file of failed) console.log(`Failed: ${file}`);
    return failed.length ? 1 : 0;
  } finally {
    await test.end();
    server.kill("SIGINT");
    await server.exited;
    rmSync(mailDir, { recursive: true, force: true });
  }
}

/** Test files whose path contains one of the given parts; without parts, all of them. */
function testFiles(parts: string[]): string[] {
  const all = [...new Bun.Glob("e2e/**/*.test.ts").scanSync()].sort();
  if (!parts.length) return all;
  const found = parts.map((part) => all.filter((file) => file.includes(part)));
  const missing = parts.filter((_, i) => !found[i]?.length);
  if (missing.length) throw new Error(`No test files for: ${missing.join(", ")}`);
  return [...new Set(found.flat())];
}

/** Back to the seed data: every table emptied, except the migrations and the owner they create. */
async function reseed(sql: postgres.Sql, env: Record<string, string | undefined>) {
  const tables = await sql<{ name: string }[]>`
    select format('%I.%I', schemaname, tablename) as name from pg_tables
    where schemaname = 'ursa' and tablename not in ('__drizzle_migrations', 'users')`;
  await sql.unsafe(`truncate ${tables.map((t) => t.name).join(", ")}`);
  await sql`delete from ursa.users where id <> 'owner'`;
  await run(["bun", "run", "--silent", "db:seed"], env);
}

/** The seed tasks as a failed file left them: shows whether a test changed them (#815). */
async function printTasks(sql: postgres.Sql, file: string) {
  const tasks = await sql`
    select id, title, date, day_part, status, done_at, deleted_at, updated_at from ursa.tasks
    where id like 'seed-%' order by id`;
  console.log(`Seed tasks after ${file}:`);
  for (const task of tasks) console.log(JSON.stringify(task));
}

async function runTests(files: string[], origin: string, env: Record<string, string | undefined>) {
  // WebKit launch in beforeAll: default 5 s timeout is tight on CI when multiple browsers run.
  const proc = Bun.spawn(
    ["bun", "test", ...files.map((file) => `./${file}`), "--timeout", "60000"],
    {
      env: { ...env, E2E_URL: origin },
      stdout: "inherit",
      stderr: "inherit",
    },
  );
  return proc.exited;
}

async function run(cmd: string[], env: Record<string, string | undefined>) {
  const code = await Bun.spawn(cmd, { env, stdout: "inherit", stderr: "inherit" }).exited;
  if (code !== 0) throw new Error(`${cmd.join(" ")} exited with code ${code}`);
}

// Wait until the server responds (first Vite build takes a few seconds)
async function waitFor(href: string, ms = 60_000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      if ((await fetch(href)).ok) return;
    } catch {}
    await Bun.sleep(300);
  }
  throw new Error(`The server did not respond within ${ms / 1000} s: ${href}`);
}

process.exit(await main());
