"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { acceptInvite, currentEmail } from "@/lib/account";
import { cloudEnabled } from "@/lib/supabase/client";
import { activeChildren, useStore } from "@/lib/store";

/** Accept a co-parent invite. The token travels in the URL fragment, so it never reaches server logs. */
export default function Join() {
  const [state, setState] = useState<"checking" | "signin" | "ready" | "joining" | "done" | "error">("checking");
  const [msg, setMsg] = useState("");
  const [token, setToken] = useState("");
  const localKids = useStore((s) => activeChildren(s).length) ?? 0;

  useEffect(() => {
    void (async () => {
      const t = location.hash.slice(1);
      const email = cloudEnabled && t ? await currentEmail() : null;
      setToken(t);
      if (!cloudEnabled || !t) {
        setState("error");
        setMsg(!cloudEnabled ? "Family accounts aren't switched on yet." : "This link is missing its invite code.");
      } else if (email) setState("ready");
      else {
        sessionStorage.setItem("thrive:after-signin", `/join#${t}`);
        setState("signin");
      }
    })();
  }, []);

  return (
    <Shell>
      <h1 className="t-display pt-4">Join your family</h1>
      {state === "signin" && (
        <>
          <p className="mt-3">You&apos;ve been invited to share a family plan. Sign in or create an account first, then you&apos;ll come right back here.</p>
          <Link href="/signin" className="btn btn-trim mt-4">
            Sign in
          </Link>
        </>
      )}
      {state === "ready" && (
        <>
          <p className="mt-3">You&apos;ll see the same children, plans and progress as your partner, and they&apos;ll see what you do.</p>
          {localKids > 0 && (
            <p className="sheet mt-3 p-3 text-[0.95rem]">
              Children already set up on this phone will be replaced by your family&apos;s shared profiles, so nobody shows up twice. Want a copy first? Use Download a copy on the Family page.
            </p>
          )}
          <button
            className="btn btn-trim mt-4"
            onClick={async () => {
              setState("joining");
              const err = await acceptInvite(token);
              if (err) {
                setMsg(err);
                setState("error");
              } else setState("done");
            }}
          >
            Join the family
          </button>
        </>
      )}
      {state === "joining" && <p className="mt-3">Joining…</p>}
      {state === "done" && (
        <>
          <p className="mt-3">You&apos;re in. Your family&apos;s plan is on this phone now.</p>
          <Link href="/" className="btn btn-trim mt-4">
            Go to Today
          </Link>
        </>
      )}
      {state === "error" && <p className="mt-3 text-[#9c3524]">{msg}</p>}
    </Shell>
  );
}
