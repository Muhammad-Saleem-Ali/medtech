"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { adminLogin } from "./actions";

export function AdminLogin() {
  const [error, action, pending] = useActionState(adminLogin, "");
  return (
    <form className="account-fields" action={action}>
      <div className="field">
        <label htmlFor="admin-email">Email address</label>
        <input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} required />
      </div>
      <div className="field">
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" name="password" type="password" autoComplete="current-password" maxLength={256} required />
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      <button className="button button--primary" disabled={pending} type="submit">
        {pending ? <><Spinner /> Signing in…</> : <><LogIn size={17} aria-hidden="true" /> Sign in</>}
      </button>
    </form>
  );
}
