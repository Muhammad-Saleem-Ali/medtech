import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

export function Spinner({ size = 17 }: { size?: number }) {
  return <LoaderCircle size={size} className="spinner" aria-hidden="true" />;
}

export function LoadingStatus({ children }: { children: ReactNode }) {
  return <p className="loading-status" role="status"><Spinner />{children}</p>;
}
