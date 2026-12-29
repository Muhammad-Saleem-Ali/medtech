import type { ReactNode } from "react";
import { PawPrint, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function AccountAccess({ title, available, children, variant }: {
  title: string; available: boolean; children: ReactNode; variant?: "login" | "signup";
}) {
  const accountCard = variant === "login" || variant === "signup";
  const content = available ? children : (
    <div className="shop-panel auth-panel">
      <p>Online accounts are currently unavailable.</p>
      <ButtonLink href="/contact" variant="outline">Contact Us</ButtonLink>
    </div>
  );

  return (
    <section className={`auth-page${accountCard ? " auth-page--account" : ""}${variant === "signup" ? " auth-page--signup" : ""}`}>
      <div className="shell auth-shell">
        {accountCard ? <div className="auth-login-card">
          <div className="auth-login-hero">
            <div className="auth-login-topline">
              <span className="auth-login-eyebrow">Vetora account</span>
              <span className="auth-login-secure"><ShieldCheck size={14} aria-hidden="true" /> {variant === "signup" ? "Secure sign-up" : "Secure sign-in"}</span>
            </div>
            <span className="auth-login-orbit" aria-hidden="true">
              <span className="auth-login-mark"><PawPrint size={42} strokeWidth={1.8} /></span>
            </span>
            <h1>{title}</h1>
            <p className="auth-login-intro">{variant === "signup"
              ? "Keep your addresses and order details in one place."
              : "Your orders and checkout are just a sign-in away."}</p>
          </div>
          {content}
          <p className="auth-login-assurance"><ShieldCheck size={15} aria-hidden="true" /> Secure access to your Vetora account</p>
        </div> : <>
          <h1>{title}</h1>
          {content}
        </>}
      </div>
      {accountCard && <svg className="auth-footer-wave" viewBox="0 0 1440 38" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 10C180 0 300 2 480 15S760 22 960 10 1240 3 1440 13V38H0Z" fill="#6655bf" />
        <path d="M0 19C180 9 300 11 480 24S760 31 960 19 1240 12 1440 22V38H0Z" fill="#0b2357" />
      </svg>}
    </section>
  );
}
