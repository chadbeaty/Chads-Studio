"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui";
import { signIn } from "@/lib/account";
import { track } from "@/lib/analytics";
import { cloudEnabled } from "@/lib/supabase/client";

export default function SignIn() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <Shell>
      <div className="rise pt-8 pb-10">
        <div className="kicker">PRESS PASS</div>
        <h1 className="display mt-1 text-[2.4rem] leading-none font-extrabold italic">{mode === "up" ? "Get your press pass" : "Welcome back"}</h1>
        <p className="mt-3 text-paper-2">Optional. Play as a guest as long as you like. An account keeps your games safe if you switch phones and puts your name on the leaderboards.</p>

        {!cloudEnabled ? (
          <div className="mt-6 rounded-[6px] border border-line p-4">
            <p>Accounts aren&apos;t switched on yet. Everything you play is saved on this phone in the meantime.</p>
            <Button href="/" tone="ghost" className="mt-4">
              Back to the game
            </Button>
          </div>
        ) : (
          <>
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
                  if (mode === "up") track("signup");
                  router.replace("/profile");
                }
              }}
            >
              <label className="block">
                <span className="label">Email</span>
                <input type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label className="block">
                <span className="label">Password</span>
                <input type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
              </label>
              {mode === "up" && <p className="text-[0.8rem] text-dim">You confirm you&apos;re 16 or older and agree to play nice. Your games on this phone come with you.</p>}
              {msg && (
                <p role="alert" className="text-sm text-tally">
                  {msg}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}
              </Button>
            </form>
            <button className="mt-4 min-h-11 text-sm text-paper-2 underline underline-offset-4" onClick={() => setMode(mode === "in" ? "up" : "in")}>
              {mode === "in" ? "New here? Get a press pass" : "Have an account? Sign in"}
            </button>
          </>
        )}
        <p className="mt-8 text-[0.8rem] text-dim">
          See <Link href="/about#privacy" className="underline">what we keep</Link>.
        </p>
      </div>
    </Shell>
  );
}
