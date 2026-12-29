import { defineConfig } from "vitest/config";

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5434/quotes_test";

export default defineConfig({
  test: {
    globalSetup: "./tests/global-setup.ts",
    env: { DATABASE_URL: TEST_DATABASE_URL },
    provide: { databaseUrl: TEST_DATABASE_URL },
    hookTimeout: 60_000,
  },
});
