import { createHash } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalDatabase = globalThis as typeof globalThis & { vetoraPrisma?: PrismaClient };

function postgresConnectionString(connectionString: string) {
  const url = new URL(connectionString);
  if (!url.hostname.endsWith(".neon.tech")) return connectionString;

  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}

export function getDatabase(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) throw new Error("DATABASE_URL is required.");

  const existing = globalDatabase.vetoraPrisma;
  if (existing && typeof existing.blogPost?.findMany === "function") return existing;

  const collectQueryStats = process.env.NODE_ENV === "development" && process.env.DB_QUERY_STATS === "1";
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString: postgresConnectionString(connectionString), max: 5, connectionTimeoutMillis: 20_000 }),
    log: collectQueryStats ? [{ emit: "event", level: "query" }] : [],
  });
  if (collectQueryStats) {
    const stats = new Map<string, { label: string; count: number; totalMs: number }>();
    client.$on("query", (event) => {
      const fingerprint = createHash("sha256").update(event.query).digest("hex").slice(0, 10);
      const operation = event.query.trimStart().match(/^[A-Za-z]+/)?.[0]?.toUpperCase() ?? "SQL";
      const table = event.query.match(/\b(?:FROM|INTO|UPDATE)\s+(?:"[^"]+"\.)?"([^"]+)"/i)?.[1] ?? "unknown";
      const entry = stats.get(fingerprint) ?? { label: `${operation} ${table}`, count: 0, totalMs: 0 };
      entry.count++;
      entry.totalMs += event.duration;
      stats.set(fingerprint, entry);
    });
    const timer = setInterval(() => {
      if (!stats.size) return;
      const top = [...stats.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 5)
        .map(([fingerprint, { label, count, totalMs }]) => ({ fingerprint, label, count, totalMs }));
      console.info("Database queries (last minute):", { total: [...stats.values()].reduce((sum, item) => sum + item.count, 0), top });
      stats.clear();
    }, 60_000);
    timer.unref();
  }
  globalDatabase.vetoraPrisma = client;
  if (existing) void existing.$disconnect().catch(() => {});
  return client;
}
