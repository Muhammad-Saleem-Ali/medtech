"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cartUnitCount, parseCartLines, type CartChange, type CartItem, type CartMutation, type CartStatus, type ShopPricing } from "@/lib/shop/model";

const legacyKey = "vetora-cart";

function readLegacyCart() {
  try {
    return parseCartLines(JSON.parse(localStorage.getItem(legacyKey) ?? "[]")) ?? [];
  } catch {
    return [];
  }
}

function clearLegacyCart() {
  try {
    localStorage.removeItem(legacyKey);
  } catch {
    // The server has already recorded the import.
  }
}

type CartContextValue = {
  lines: CartItem[];
  count: number;
  ready: boolean;
  busy: boolean;
  pendingChange?: CartMutation;
  refreshing: boolean;
  error: string;
  pricing: ShopPricing;
  addProduct: (slug: string, quantity?: number) => Promise<CartStatus | "error">;
  setQuantity: (slug: string, quantity: number) => Promise<CartStatus | "error">;
  refreshCart: () => Promise<CartStatus | "error">;
  clearCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ pricing, enabled, initialLines, initialLoadFailed, children }: {
  pricing: ShopPricing; enabled: boolean; initialLines: CartItem[]; initialLoadFailed: boolean; children: ReactNode;
}) {
  const [lines, setLines] = useState<CartItem[]>(initialLines);
  const [ready, setReady] = useState(!enabled || !initialLoadFailed);
  const [pendingChanges, setPendingChanges] = useState<CartMutation[]>([]);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState("");
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const channel = useRef<BroadcastChannel | null>(null);

  const requestCart = useCallback((change?: CartMutation): Promise<CartStatus | "error"> => {
    if (!enabled) return Promise.resolve("error");
    if (change) setPendingChanges((changes) => [...changes, change]);
    else setRefreshCount((count) => count + 1);

    async function send(): Promise<CartStatus | "error"> {
      const legacy = readLegacyCart();
      const importChange = legacy.length ? { type: "import", lines: legacy } as const : undefined;
      const initial = importChange ?? change;
      async function sendRequest(body?: CartChange) {
        const response = await fetch("/api/cart", body ? {
          method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
        } : { cache: "no-store" });
        if (!response.ok) throw new Error("Cart request failed");
        return await response.json() as { lines: CartItem[]; status?: CartStatus };
      }

      try {
        let result = await sendRequest(initial);
        if (importChange) {
          clearLegacyCart();
          if (change) result = await sendRequest(change);
        }
        setLines(result.lines);
        setError(result.status === "unavailable" ? "This item is unavailable." : "");
        if (initial) channel.current?.postMessage("changed");
        return result.status ?? "saved";
      } catch {
        setError("Your cart could not be updated. Please try again.");
        return "error";
      } finally {
        setReady(true);
        if (change) setPendingChanges((changes) => changes.slice(1));
        else setRefreshCount((count) => count - 1);
      }
    }

    // Share the first cookie write between tabs when the browser supports Web Locks.
    const result = queue.current.then(() => navigator.locks ? navigator.locks.request("vetora-cart", send).catch(send) : send());
    queue.current = result;
    return result;
  }, [enabled]);

  const refreshCart = useCallback(() => requestCart(), [requestCart]);

  const clearCart = useCallback(() => {
    async function clear() {
      if (enabled) {
        const response = await fetch("/api/cart", { method: "DELETE", cache: "no-store" });
        if (!response.ok) throw new Error("Cart could not be cleared");
      }
      clearLegacyCart();
      setLines([]);
      setError("");
      channel.current?.postMessage("changed");
    }
    const result = queue.current.then(clear, clear);
    queue.current = result.catch(() => {});
    return result;
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    function refresh() { void refreshCart(); }
    const updates = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("vetora-cart");
    channel.current = updates;
    updates?.addEventListener("message", refresh);
    window.addEventListener("focus", refresh);
    if (initialLoadFailed || readLegacyCart().length) refresh();
    return () => {
      updates?.close();
      channel.current = null;
      window.removeEventListener("focus", refresh);
    };
  }, [enabled, initialLoadFailed, refreshCart]);

  return (
    <CartContext.Provider value={{
      lines, count: cartUnitCount(lines, pendingChanges), ready, busy: pendingChanges.length > 0, pendingChange: pendingChanges[0], refreshing: refreshCount > 0,
      error, pricing, refreshCart,
      clearCart,
      addProduct: (slug, quantity = 1) => requestCart({ type: "add", slug, quantity }),
      setQuantity: (slug, quantity) => requestCart({ type: "set", slug, quantity }),
    }}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("CartProvider is missing.");
  return context;
}
