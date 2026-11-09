import { Pool, type PoolConfig } from "pg";

let pool: Pool | null = null;

const resolveSsl = (connectionString: string): PoolConfig["ssl"] => {
  const setting = process.env.DATABASE_SSL?.trim().toLowerCase();
  if (setting === "true") {
    return { rejectUnauthorized: false };
  }
  if (setting === "false") {
    return undefined;
  }
  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");
  return isLocal ? undefined : { rejectUnauthorized: false };
};

export const getDatabasePool = (): Pool => {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for Postgres persistence");
  }
  if (!pool) {
    const config: PoolConfig = {
      connectionString,
      max: Number(process.env.DATABASE_POOL_SIZE) || 10,
    };
    const ssl = resolveSsl(connectionString);
    if (ssl !== undefined) {
      config.ssl = ssl;
    }
    pool = new Pool(config);
    pool.on("error", (error) => {
      console.error("Unexpected Postgres pool error", error);
    });
  }
  return pool;
};

export const closeDatabasePool = async (): Promise<void> => {
  if (pool) {
    const current = pool;
    pool = null;
    await current.end();
  }
};
