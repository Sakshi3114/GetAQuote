import { existsSync } from "node:fs";
import { connect } from "node:net";
import path from "node:path";
import { createPostgres } from "./postgres";

const PORT = 5433;
const dir = path.resolve(import.meta.dirname, "../.local-db");
const isNew = !existsSync(path.join(dir, "PG_VERSION"));

function isPortInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ port, host: "127.0.0.1" });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

if (await isPortInUse(PORT)) {
  console.error(
    `Port ${PORT} is already in use. The database may be running in another window.\n` +
      "If it isn't, end any leftover postgres process from this project, then try again.",
  );
  process.exit(1);
}

const postgres = createPostgres({ dir, port: PORT, persistent: true });
if (isNew) await postgres.initialise();
await postgres.start();
if (isNew) await postgres.createDatabase("quotes");

console.log(`PostgreSQL is running on port ${PORT}. Keep this window open. Press Ctrl+C to stop.`);
