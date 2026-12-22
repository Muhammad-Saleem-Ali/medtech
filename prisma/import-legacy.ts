import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { parseArgs } from "node:util";
import { loadEnvConfig } from "@next/env";
import { getDatabase } from "../src/lib/db";
import type { Address, OrderLine, Totals } from "../src/lib/shop/model";

type Dates = { createdAt: string | number; updatedAt: string | number };
type LegacyUser = Dates & { id: string; name: string; email: string; emailVerified: number; image: string | null };
type LegacyAccount = Dates & { id: string; accountId: string; providerId: string; userId: string; password: string | null };
type LegacyOrder = { id: string; user_id: string; checkout_key: string; created_at: string; demo: number; record: string };
type OrderSnapshot = { email: string; billing: Address; shipping: Address; lines: OrderLine[]; totals: Totals };
type LegacyInquiry = { id: string; receivedAt: string; name: string; email: string; phone: string; subject: string; message: string };

function authDates({ createdAt, updatedAt }: Dates) {
  return { createdAt: new Date(createdAt), updatedAt: new Date(updatedAt) };
}

function readSqlite(path: string) {
  const source = new DatabaseSync(path, { readOnly: true });
  try {
    source.exec("BEGIN");
    const users = source.prepare('SELECT id, name, email, emailVerified, image, createdAt, updatedAt FROM "user"').all() as LegacyUser[];
    const accounts = source.prepare("SELECT id, accountId, providerId, userId, password, createdAt, updatedAt FROM account WHERE providerId = ?").all("credential") as LegacyAccount[];
    const orders = source.prepare("SELECT id, user_id, checkout_key, created_at, demo, record FROM store_order").all() as LegacyOrder[];
    return { users, accounts, orders };
  } finally {
    source.close();
  }
}

async function main() {
  const { values } = parseArgs({ options: { sqlite: { type: "string" }, inquiries: { type: "string" } } });
  if (!values.sqlite && !values.inquiries) throw new Error("Pass --sqlite <path>, --inquiries <path>, or both.");

  const { users, accounts, orders } = values.sqlite ? readSqlite(values.sqlite) : { users: [], accounts: [], orders: [] };
  const inquiries = values.inquiries
    ? (await readFile(values.inquiries, "utf8")).split(/\r?\n/).filter((line) => line.trim()).map((line) => JSON.parse(line) as LegacyInquiry)
    : [];

  loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
  const db = getDatabase(process.env.DIRECT_URL || process.env.DATABASE_URL);
  try {
    await db.$transaction(async (tx) => {
      for (const user of users) {
        const { id, name, email, image } = user;
        const stored = await tx.user.upsert({
          where: { id }, update: {}, create: { id, name, email, image, emailVerified: !!user.emailVerified, ...authDates(user) },
          select: { email: true },
        });
        if (stored.email !== email) throw new Error("A legacy user ID is already associated with a different email.");
      }
      await tx.account.createMany({
        data: accounts.map((account) => ({ ...account, ...authDates(account) })), skipDuplicates: true,
      });
      for (const row of orders) {
        const { email, billing, shipping, lines, totals } = JSON.parse(row.record) as OrderSnapshot;
        await tx.storeOrder.upsert({
          where: { id: row.id }, update: {},
          create: {
            id: row.id, userId: row.user_id, checkoutKey: row.checkout_key, createdAt: new Date(row.created_at),
            demo: !!row.demo, email, billing, shipping, ...totals,
            lines: { create: lines.map((line, position) => ({ ...line, position })) },
          },
        });
      }
      await tx.inquiry.createMany({
        data: inquiries.map((inquiry) => ({ ...inquiry, receivedAt: new Date(inquiry.receivedAt) })), skipDuplicates: true,
      });
    }, { timeout: 60_000 });
    console.log(`Processed ${users.length} users, ${accounts.length} credentials, ${orders.length} orders, and ${inquiries.length} inquiries.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Legacy import failed.");
  process.exitCode = 1;
});
