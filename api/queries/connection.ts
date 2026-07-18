import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@db/schema";
import { env } from "../lib/env";

let pool: mysql.Pool;
let db: ReturnType<typeof drizzle<typeof schema>>;

export function getDb() {
  if (!db) {
    if (!pool) {
      pool = mysql.createPool({
        uri: env.databaseUrl,
      });
    }
    db = drizzle(pool, { schema, mode: "default" });
  }
  return db;
}
