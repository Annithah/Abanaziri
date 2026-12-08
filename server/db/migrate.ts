/** Applies every migration in server/db/migrations. Run with `npm run db:migrate`. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closeDb, getDb, type Db } from "./index";

export const migrationsFolder = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "migrations",
);

export async function migrate(db: Db, url: string) {
  if (url.startsWith("pglite:")) {
    const { migrate: run } = await import("drizzle-orm/pglite/migrator");
    await run(db as unknown as Parameters<typeof run>[0], { migrationsFolder });
  } else {
    const { migrate: run } = await import("drizzle-orm/postgres-js/migrator");
    await run(db, { migrationsFolder });
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const url = process.env["DATABASE_URL"] ?? "";
  const db = await getDb();
  await migrate(db, url);
  console.log("Migrations applied.");
  await closeDb();
}
