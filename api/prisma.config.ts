import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // Reads the variable directly instead of using src/env.ts, because `prisma generate`
    // also runs while the web app is being built, where the API's settings don't exist.
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5433/quotes",
  },
});
