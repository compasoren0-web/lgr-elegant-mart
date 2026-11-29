
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

let dbInstance: ReturnType<typeof drizzle> | undefined;
let sqlClient: ReturnType<typeof postgres> | undefined;

/**
 * ایجاد اتصال مستقل PostgreSQL در سمت سرور
 */
export function getDb() {
  if (!dbInstance) {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error("DATABASE_URL is not configured");
    }

    sqlClient = postgres(databaseUrl, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });

    dbInstance = drizzle(sqlClient);
  }

  return dbInstance;
}

/**
 * دسترسی به کلاینت PostgreSQL در صورت نیاز
 */
export function getDbClient() {
  getDb();
  return sqlClient!;
}
