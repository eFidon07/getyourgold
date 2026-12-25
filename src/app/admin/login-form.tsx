"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-6 space-y-4">
      <label className="block space-y-1.5">
        <span className="font-medium">Password</span>
        <input
          className="field"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          autoFocus
        />
      </label>
      {state && (
        <p role="alert" className="font-medium text-alert">
          {state.message}
        </p>
      )}
      <button className="btn btn-gold w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
