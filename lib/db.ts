import "server-only";
import postgres from "postgres";
let connection: ReturnType<typeof postgres> | undefined;
export function database() {
  if (!process.env.POSTGRES_URL) throw new Error("POSTGRES_URL is required");
  return (connection ??= postgres(process.env.POSTGRES_URL, {
    ssl: "require",
    prepare: false,
    max: 3,
    idle_timeout: 20,
  }));
}
export async function asUser<T>(
  userId: string,
  work: (tx: postgres.TransactionSql) => Promise<T>,
): Promise<T> {
  const value = await database().begin(async (tx) => {
    await tx`select set_config('request.jwt.claims',${JSON.stringify({ sub: userId, role: "authenticated" })},true)`;
    await tx`set local role authenticated`;
    return work(tx);
  });
  return value === undefined ? (value as T) : JSON.parse(JSON.stringify(value)) as T;
}
export async function asWebsite<T>(
  work: (tx: postgres.TransactionSql) => Promise<T>,
): Promise<T> {
  const value = await database().begin(async (tx) => {
    await tx`set local role ieht_website`;
    return work(tx);
  });
  return value === undefined ? (value as T) : JSON.parse(JSON.stringify(value)) as T;
}
