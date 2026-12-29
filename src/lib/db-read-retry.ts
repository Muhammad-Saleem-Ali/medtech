const transientCodes = new Set([
  "EAI_AGAIN", "ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "ENETUNREACH",
  "P1001", "P1008", "P1017", "P2024",
]);

export function isTransientDatabaseError(error: unknown) {
  let current = error;
  for (let depth = 0; depth < 3 && current && typeof current === "object"; depth++) {
    const code = "code" in current ? current.code : undefined;
    if (typeof code === "string" && transientCodes.has(code)) return true;
    const message = "message" in current ? current.message : undefined;
    if (typeof message === "string" && /connection terminated (?:due to connection timeout|unexpectedly)/i.test(message)) return true;
    current = "cause" in current ? current.cause : undefined;
  }
  return false;
}

export async function retryDatabaseRead<T>(read: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await read();
    } catch (error) {
      if (attempt >= 2 || !isTransientDatabaseError(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 300 * 3 ** attempt));
    }
  }
}
