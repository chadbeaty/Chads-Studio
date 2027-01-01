"use client";

import { useActionState, useEffect } from "react";
import { PROMISE } from "@/content/site";
import { talk } from "./actions";

export function Talk({ token, asked }: { token: string; asked: boolean }) {
  const [state, go, busy] = useActionState(talk.bind(null, token), asked ? "yes" : "");
  useEffect(() => {
    // Our own look at the page, from the desk, doesn't count.
    if (new URLSearchParams(location.search).has("me")) return;
    navigator.sendBeacon(`/for/${token}/open`);
  }, [token]);
  if (state === "yes") return <p role="status"><strong>Got it.</strong> You&apos;ll hear from us within {PROMISE.reply}.</p>;
  return (
    <form action={go}>
      <p>Tap once and we&apos;ll write to you within {PROMISE.reply}. Or just reply to the email this came in. Either way, the report&apos;s yours.</p>
      <p><button className="button" disabled={busy}>{busy ? "Sending" : "Yes, let's talk"}</button></p>
      {state === "no" && <p role="alert">That didn&apos;t go through. Reply to our email instead.</p>}
    </form>
  );
}
