import assert from "node:assert/strict";
import test from "node:test";
import { isTransientDatabaseError, retryDatabaseRead } from "./db-read-retry";

test("retries a transient read failure without changing its result", async () => {
  let attempts = 0;
  const result = await retryDatabaseRead(async () => {
    attempts++;
    if (attempts === 1) throw Object.assign(new Error("DNS temporarily unavailable"), { code: "EAI_AGAIN" });
    return { count: 12 };
  });
  assert.deepEqual(result, { count: 12 });
  assert.equal(attempts, 2);
});

test("does not retry a schema or query error", async () => {
  let attempts = 0;
  await assert.rejects(retryDatabaseRead(async () => {
    attempts++;
    throw Object.assign(new Error("Missing database column"), { code: "P2022" });
  }), /Missing database column/);
  assert.equal(attempts, 1);
  assert.equal(isTransientDatabaseError(new Error("Connection terminated unexpectedly")), true);
  assert.equal(isTransientDatabaseError(new Error("Session lookup failed", {
    cause: Object.assign(new Error("DNS temporarily unavailable"), { code: "EAI_AGAIN" }),
  })), true);
});
