"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export function SignIn() {
  const [problem, go, busy] = useActionState(signIn, "");
  return (
    <form action={go} className="form desk-in">
      <p>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required aria-describedby="in-problem" />
      </p>
      <button className="button" disabled={busy}>{busy ? "Checking" : "Sign in"}</button>
      <p className="problem" id="in-problem" role="alert">{problem}</p>
    </form>
  );
}
