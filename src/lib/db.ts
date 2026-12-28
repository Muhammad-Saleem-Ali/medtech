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

  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString: postgresConnectionString(connectionString), max: 5, connectionTimeoutMillis: 10_000 }),
  });
  globalDatabase.vetoraPrisma = client;
  if (existing) void existing.$disconnect().catch(() => {});
  return client;
}
