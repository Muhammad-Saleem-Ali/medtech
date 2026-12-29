"use client";

import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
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

function authErrorMessage({ message, status }: { message?: unknown; status: number }, fallback: string) {
  if (status >= 400 && status < 500 && typeof message === "string" && message.trim()) return message;
  if (status === 429) return "Too many attempts. Wait a moment and try again.";
  return fallback;
}

function PasswordField({ id, name, label, newPassword, hint, decorated, placeholder }: {
  id: string;
  name: string;
  label: string;
  newPassword: boolean;
  hint?: string;
  decorated?: boolean;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={`password-input${decorated ? " auth-input-wrap" : ""}`}>
        {decorated && <LockKeyhole className="auth-field-icon" size={18} aria-hidden="true" />}
        <input id={id} name={name} type={visible ? "text" : "password"} placeholder={placeholder} required
          autoComplete={newPassword ? "new-password" : "current-password"}
          minLength={newPassword ? minPasswordLength : undefined} maxLength={maxPasswordLength}
          aria-describedby={hint ? `${id}-hint` : undefined} />
        <button className="icon-button" type="button" aria-controls={id}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          onClick={() => setVisible((previous) => !previous)}>
          <Icon size={18} aria-hidden="true" />
        </button>
      </div>
      {hint && <p className="shop-note" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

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
  const decorated = mode === "login" || signingUp;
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
        else setError(authErrorMessage(result.error, "We couldn’t sign you in. Check your email and password."));
      } else if (signingUp) {
        const name = String(data.get("name") ?? "").trim();
        if (!name) {
          setError("Enter your name.");
          return;
        }
        const result = await authClient.signUp.email({ email, password, name, callbackURL: loginHref });
        if (result.error) setError(authErrorMessage(result.error, "We couldn’t create the account. Check your email and password, or try signing in."));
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
      {!decorated && <p className="shop-note">{details.description}</p>}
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
          {signingUp && <div className="field"><label htmlFor="account-name">Full name <span className="required-mark">*</span></label>
            <div className="auth-input-wrap"><UserRound className="auth-field-icon" size={18} aria-hidden="true" />
              <input id="account-name" name="name" autoComplete="name" placeholder="Enter your full name" maxLength={100} required />
            </div></div>}
          {!resetting && <div className="field"><label htmlFor="account-email">Email address{decorated && <span className="required-mark"> *</span>}</label>
            <div className={decorated ? "auth-input-wrap" : undefined}>
              {decorated && <Mail className="auth-field-icon" size={18} aria-hidden="true" />}
              <input id="account-email" name="email" type="email" autoComplete="email" placeholder={decorated ? "you@example.com" : undefined} maxLength={254} required />
            </div></div>}
          {mode !== "forgot" && (
            <PasswordField id="account-password" name="password" label={resetting ? "New password" : "Password"}
              newPassword={newPassword} decorated={decorated} placeholder={mode === "login" ? "Enter your password" : signingUp ? "Create a password" : undefined}
              hint={signingUp ? `Use at least ${minPasswordLength} characters.` : undefined} />
          )}
          {newPassword && (
            <PasswordField id="account-confirm" name="confirm" label="Confirm password" newPassword decorated={decorated}
              placeholder={signingUp ? "Confirm your password" : undefined} />
          )}
          {mode === "login" && canResetPassword && <Link className="text-link" href="/forgot-password">Forgot password?</Link>}
          {error && <p className="field-error" role="alert">{error}</p>}
          <button className="button button--primary" type="submit" disabled={busy} aria-busy={busy}>
            {decorated ? <>
              <span>{busy ? details.pending : details.action}</span>
              {busy ? <Spinner /> : <span className="auth-login-submit-icon"><ArrowRight size={18} aria-hidden="true" /></span>}
            </> : <>{busy ? details.pending : details.action}{busy ? <Spinner /> : <ArrowRight size={17} aria-hidden="true" />}</>}
          </button>
        </form>
      )}
      {mode === "login" && <p className="auth-links">New to Vetora? <Link href={signupHref} className="text-link">Create an account</Link></p>}
      {signingUp && !message && <p className="auth-links">Already have an account? <Link href={loginHref} className="text-link">Sign in</Link></p>}
      {mode === "forgot" && !message && <p className="auth-links"><Link href={loginHref} className="text-link">Back to sign in</Link></p>}
    </div>
  );
}
