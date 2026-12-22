import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";

export function AccountAccess({ title, available, children }: { title: string; available: boolean; children: ReactNode }) {
  return (
    <section className="auth-page">
      <div className="shell auth-shell">
        <h1>{title}</h1>
        {available ? children : (
          <div className="shop-panel auth-panel">
            <p>Online accounts are currently unavailable.</p>
            <ButtonLink href="/contact" variant="outline">Contact Us</ButtonLink>
          </div>
        )}
      </div>
    </section>
  );
}
