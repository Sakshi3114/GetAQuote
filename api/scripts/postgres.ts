import EmbeddedPostgres from "embedded-postgres";

/** A real PostgreSQL server that runs from node_modules, so nobody has to install one. */
export function createPostgres(options: { dir: string; port: number; persistent: boolean }) {
  return new EmbeddedPostgres({
    databaseDir: options.dir,
    port: options.port,
    persistent: options.persistent,
    user: "postgres",
    password: "postgres",
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    onLog: () => {},
  });
}
