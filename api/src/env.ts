const isProduction = process.env.NODE_ENV === "production";

/** Local runs fall back to a default. Production must set the value, so a mistake fails at startup. */
function read(name: string, localDefault: string): string {
  const value = process.env[name];
  if (value) return value;
  if (isProduction) throw new Error(`Set the ${name} environment variable.`);
  return localDefault;
}

export const env = {
  databaseUrl: read("DATABASE_URL", "postgresql://postgres:postgres@localhost:5433/quotes"),
  webOrigins: read("WEB_ORIGIN", "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, "")),
  port: Number(read("PORT", "4000")),
};
