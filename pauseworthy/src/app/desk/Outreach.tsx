"use client";

import { useState } from "react";

/** The private link and a first draft of the email. Nothing is sent from here. */
export function Outreach({ url, to, subject, body }: { url: string; to: string; subject: string; body: string }) {
  const [title, setTitle] = useState(subject);
  const [words, setWords] = useState(body);
  const [copied, setCopied] = useState("");
  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(`${what} copied.`);
    } catch {
      setCopied("Your browser wouldn't copy it. Select the text and copy it yourself.");
    }
  };
  return (
    <div className="form">
      <p><label htmlFor="link">The private link</label><input id="link" readOnly value={url} onFocus={(e) => e.target.select()} /></p>
      <div className="ctas">
        <button type="button" className="button line" onClick={() => copy("Link", url)}>Copy the link</button>
        <a className="link" href={`${url}?me`} target="_blank">Open it without counting</a>
      </div>
      <p><label htmlFor="subject">Email subject</label><input id="subject" value={title} onChange={(e) => setTitle(e.target.value)} /></p>
      <p><label htmlFor="words">Email</label><textarea id="words" rows={13} value={words} onChange={(e) => setWords(e.target.value)} /></p>
      <div className="ctas">
        <a className="button" href={`mailto:${to}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(words)}`}>Open in my email</a>
        <button type="button" className="button line" onClick={() => copy("Email", words)}>Copy the email</button>
      </div>
      <p role="status" className="said">{copied}</p>
    </div>
  );
}
