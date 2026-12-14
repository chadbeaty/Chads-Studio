"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { signIn } from "@/lib/account";
import { cloudEnabled } from "@/lib/supabase/client";

export default function SignIn() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (!cloudEnabled)
    return (
      <Shell>
        <h1 className="t-display pt-4">Family accounts</h1>
        <p className="mt-3">Family accounts aren&apos;t switched on yet. Everything works on this phone in the meantime.</p>
        <Link href="/family" className="btn btn-quiet mt-4 border border-rule">
          Back to Family
        </Link>
      </Shell>
    );

  return (
    <Shell>
      <h1 className="t-display pt-4">{mode === "in" ? "Sign in" : "Create a family account"}</h1>
      <p className="mt-2 text-lead">For syncing between parents&apos; phones. Your children&apos;s profiles from this phone come with you.</p>
      <form
        className="mt-6 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMsg(null);
          const err = await signIn(email.trim(), password, mode);
          setBusy(false);
          if (err) setMsg(err);
          else {
            const next = sessionStorage.getItem("thrive:after-signin");
            sessionStorage.removeItem("thrive:after-signin");
            router.replace(next ?? "/family");
          }
        }}
      >
        <label className="block">
          <span className="font-medium">Email</span>
          <input type="email" required autoComplete="email" className="field mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="font-medium">Password</span>
          <input type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} className="field mt-1.5" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {mode === "up" && <p className="t-meta">You confirm you&apos;re a parent or legal guardian, 18 or older.</p>}
        {msg && <p className="text-[0.95rem] text-[#9c3524]">{msg}</p>}
        <button className="btn btn-trim w-full" disabled={busy}>
          {busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}
        </button>
      </form>
      <button className="link-quiet tap mt-3 -ml-2" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
      </button>
    </Shell>
  );
}
