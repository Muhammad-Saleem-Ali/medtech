"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { authClient } from "@/lib/shop/auth-client";
import { maxPasswordLength, minPasswordLength } from "@/lib/shop/model";

type Mode = "login" | "signup" | "forgot" | "reset";

const content = {
  login: { action: "Sign In", pending: "Signing in…", description: "Access your orders and continue to checkout." },
  signup: { action: "Create Account", pending: "Creating account…", description: "Create an account to place orders and find your transfer instructions later." },
  forgot: { action: "Send Reset Link", pending: "Sending…", description: "Enter the email address associated with your account." },
  reset: { action: "Save New Password", pending: "Saving…", description: `Choose a password with at least ${minPasswordLength} characters.` },
};

export function AccountForm({ mode, destination = "/account", token, demo, canResetPassword = false }: {
  mode: Mode;
  destination?: string;
  token?: string;
  demo: boolean;
  canResetPassword?: boolean;
}) {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const details = content[mode];
  const loginHref = destination === "/account" ? "/login" : `/login?next=${encodeURIComponent(destination)}`;
  const signupHref = destination === "/account" ? "/signup" : `/signup?next=${encodeURIComponent(destination)}`;
  const signingUp = mode === "signup";
  const resetting = mode === "reset";
  const newPassword = signingUp || resetting;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (newPassword && password.length < minPasswordLength) {
      setError(`Use at least ${minPasswordLength} characters for your password.`);
      return;
    }
    if (newPassword && password !== data.get("confirm")) {
      setError("The passwords don’t match.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        const result = await authClient.signIn.email({ email, password, callbackURL: destination });
        if (!result.error) window.location.assign(destination);
        else if (result.error.code === "EMAIL_NOT_VERIFIED") setError("Check your inbox for the verification link, then sign in again.");
        else setError(result.error.status === 429 ? "Too many attempts. Wait a moment and try again." : "We couldn’t sign you in. Check your email and password.");
      } else if (signingUp) {
        const name = String(data.get("name") ?? "").trim();
        if (!name) {
          setError("Enter your name.");
          return;
        }
        const result = await authClient.signUp.email({ email, password, name, callbackURL: loginHref });
        if (result.error) setError(result.error.status === 429 ? "Too many attempts. Wait a moment and try again." : "We couldn’t create the account. Check your email and password, or try signing in.");
        else if (result.data?.token) window.location.assign(destination);
        else setMessage("Check your inbox for the verification link. Then sign in to continue.");
      } else if (mode === "forgot") {
        const result = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
        if (result.error) setError("We couldn’t process that request. Wait a moment and try again.");
        else setMessage(demo ? "If the address is registered, the reset link is in the local preview mail file." :
          "If an account uses that email address, you’ll receive a password reset link.");
      } else if (token) {
        const result = await authClient.resetPassword({ token, newPassword: password });
        if (result.error) setError("We couldn’t reset the password. Request a new link and try again.");
        else window.location.replace("/login?reset=done");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shop-panel auth-panel">
      <p className="shop-note">{details.description}</p>
      {resetting && !token ? (
        <div className="auth-links">
          <p>This reset link is missing or expired.</p>
          <Link className="text-link" href="/forgot-password">Request a new reset link</Link>
        </div>
      ) : message ? (
        <div className="auth-links">
          <p className="auth-message" role="status">{message}</p>
          <Link className="text-link" href={loginHref}>Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="account-fields">
          {signingUp && <div className="field"><label htmlFor="account-name">Full name</label>
            <input id="account-name" name="name" autoComplete="name" maxLength={100} required /></div>}
          {!resetting && <div className="field"><label htmlFor="account-email">Email address</label>
            <input id="account-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>}
          {mode !== "forgot" && (
            <div className="field">
              <label htmlFor="account-password">{resetting ? "New password" : "Password"}</label>
              <input id="account-password" name="password" type="password" required
                autoComplete={newPassword ? "new-password" : "current-password"}
                minLength={newPassword ? minPasswordLength : undefined} maxLength={maxPasswordLength}
                aria-describedby={signingUp ? "password-format" : undefined} />
              {signingUp && <p className="shop-note" id="password-format">Use at least {minPasswordLength} characters.</p>}
            </div>
          )}
          {newPassword && <div className="field"><label htmlFor="account-confirm">Confirm password</label>
            <input id="account-confirm" name="confirm" type="password" autoComplete="new-password" minLength={minPasswordLength} maxLength={maxPasswordLength} required /></div>}
          {mode === "login" && canResetPassword && <Link className="text-link" href="/forgot-password">Forgot password?</Link>}
          {error && <p className="field-error" role="alert">{error}</p>}
          <button className="button button--primary" type="submit" disabled={busy} aria-busy={busy}>
            {busy ? details.pending : details.action}{busy ? <Spinner /> : <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>
      )}
      {mode === "login" && <p className="auth-links">New to Vetora? <Link href={signupHref} className="text-link">Create an account</Link></p>}
      {signingUp && !message && <p className="auth-links">Already have an account? <Link href={loginHref} className="text-link">Sign in</Link></p>}
      {mode === "forgot" && !message && <p className="auth-links"><Link href={loginHref} className="text-link">Back to sign in</Link></p>}
    </div>
  );
}
