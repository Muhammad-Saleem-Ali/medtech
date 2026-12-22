"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { Spinner } from "./LoadingStatus";

export function LinkFeedback({ children }: { children?: ReactNode }) {
  const { pending } = useLinkStatus();
  return pending ? <><Spinner /><span className="sr-only" role="status">Loading…</span></> : children;
}
