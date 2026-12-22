import type { Metadata } from "next";
import type { ReactNode } from "react";
import { privateMetadata } from "@/lib/shop/model";

export const metadata: Metadata = { title: "Catalog Administration", ...privateMetadata };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="admin-page"><div className="shell">{children}</div></div>;
}
