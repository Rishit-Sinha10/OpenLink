import "dotenv/config";
import { getDatabasePool } from "./pool.js";
import { SCHEMA_SQL } from "./schema.js";

const pool = getDatabasePool();

try {
  await pool.query(SCHEMA_SQL);
  console.log("Database schema is up to date.");
} finally {
  await pool.end();
}
