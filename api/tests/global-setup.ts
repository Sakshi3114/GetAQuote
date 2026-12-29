import { execSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { TestProject } from "vitest/node";
import { createPostgres } from "../scripts/postgres";

declare module "vitest" {
  interface ProvidedContext {
    databaseUrl: string;
  }
}

/** Starts a throwaway PostgreSQL for the tests, unless TEST_DATABASE_URL points to one. */
export default async function setup(project: TestProject) {
  let stop = async () => {};

  if (!process.env.TEST_DATABASE_URL) {
    const dir = path.join(mkdtempSync(path.join(tmpdir(), "quotes-test-")), "data");
    const postgres = createPostgres({ dir, port: 5434, persistent: false });
    await postgres.initialise();
    await postgres.start();
    await postgres.createDatabase("quotes_test");
    stop = () => postgres.stop();
  }

  try {
    execSync("npx prisma migrate deploy", {
      env: { ...process.env, DATABASE_URL: project.getProvidedContext().databaseUrl },
      stdio: "pipe",
    });
  } catch (error) {
    await stop();
    throw error;
  }
  return stop;
}
