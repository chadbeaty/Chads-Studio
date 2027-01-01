"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { INDUSTRIES } from "@/content/industries";
import { ADS } from "@/content/work";
import { PLANS } from "@/content/pricing";

const MAX_TOTAL = 4 * 1024 * 1024;

/** Phone photos are huge. Shrink them here so they send on a weak signal. Anything the browser can't open goes as it is. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 500_000) return file;
  try {
    const pic = await createImageBitmap(file);
    const k = Math.min(1, 1800 / Math.max(pic.width, pic.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(pic.width * k);
    canvas.height = Math.round(pic.height * k);
    canvas.getContext("2d")!.drawImage(pic, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.82));
    return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

type Errors = Record<string, string>;
const track = (name: string) => (window as unknown as { pwTrack?: (n: string) => void }).pwTrack?.(name);

export function LeadForm() {
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState({ like: "", plan: "" });
  const last = useRef("");
  const sent = useRef(false);

  useEffect(() => {
    // The page itself is the same for everyone; what someone tapped to get here arrives in the address.
    const q = new URLSearchParams(location.search);
    const f = form.current!;
    const industry = q.get("industry") ?? ADS.find((a) => a.slug === q.get("like"))?.industrySlug;
    if (industry && INDUSTRIES.some((i) => i.slug === industry)) (f.elements.namedItem("industry") as HTMLSelectElement).value = industry;
    (f.elements.namedItem("source") as HTMLInputElement).value = sessionStorage.getItem("pw:came") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the address, after the static page loads
    setPicked({ like: ADS.find((a) => a.slug === q.get("like"))?.slug ?? "", plan: PLANS.find((p) => p.slug === q.get("plan"))?.slug ?? "" });
    const left = () => {
      if (document.visibilityState === "hidden" && last.current && !sent.current) track(`form-left-at-${last.current}`);
    };
    document.addEventListener("visibilitychange", left);
    return () => document.removeEventListener("visibilitychange", left);
  }, []);

  const showErrors = (found: Errors) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) (form.current!.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setProblem("");
    setErrors({});
    try {
      const data = new FormData(e.currentTarget);
      const photos = (data.getAll("files") as File[]).filter((f) => f.size > 0);
      data.delete("files");
      if (photos.length > 3) return showErrors({ files: "Three files is the most we can take here." });
      const small = await Promise.all(photos.map(shrink));
      if (small.reduce((n, f) => n + f.size, 0) > MAX_TOTAL) return showErrors({ files: "That's too big to send here. Paste a link to it above instead." });
      small.forEach((f) => data.append("files", f));
      const res = await fetch("/api/leads", { method: "POST", body: data, headers: { Accept: "application/json" } });
      const reply = (await res.json().catch(() => ({}))) as { errors?: Errors; problem?: string };
      if (res.ok) {
        sent.current = true;
        router.push("/free-ad-concepts/sent");
        return;
      }
      if (reply.errors) showErrors(reply.errors);
      else setProblem(reply.problem ?? "That didn't send. Nothing you typed is lost. Give it another try.");
    } catch {
      setProblem("That didn't send. Check your connection and try again. Nothing you typed is lost.");
    } finally {
      if (!sent.current) setBusy(false);
    }
  }

  const note = (name: string) => (errors[name] ? <span className="bad" id={`${name}-bad`}>{errors[name]}</span> : null);
  const bits = (name: string) => ({ name, id: name, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-bad` : undefined });
  const like = ADS.find((a) => a.slug === picked.like);
  const plan = PLANS.find((p) => p.slug === picked.plan);

  return (
    <form
      ref={form}
      className="form"
      action="/api/leads"
      method="post"
      encType="multipart/form-data"
      onSubmit={submit}
      onFocus={(e) => {
        const name = (e.target as unknown as HTMLInputElement).name;
        if (!name) return;
        if (!last.current) track("form-start");
        last.current = name;
      }}
    >
      {(like || plan) && (
        <p className="picked">
          {like && <>You liked the <strong>{like.title.toLowerCase()}</strong> ad. We&apos;ll start there.</>}
          {plan && <>You&apos;re looking at <strong>{plan.name}</strong>. Ideas first, then you decide.</>}
        </p>
      )}
      <div className="pair">
        <p><label htmlFor="name">Your name</label><input {...bits("name")} autoComplete="name" required maxLength={100} />{note("name")}</p>
        <p><label htmlFor="email">Work email</label><input {...bits("email")} type="email" autoComplete="email" inputMode="email" required maxLength={200} />{note("email")}</p>
      </div>
      <div className="pair">
        <p><label htmlFor="company">Business name</label><input {...bits("company")} autoComplete="organization" required maxLength={120} />{note("company")}</p>
        <p><label htmlFor="website">Website <small>if you have one</small></label><input {...bits("website")} inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} maxLength={300} />{note("website")}</p>
      </div>
      <p><label htmlFor="sells">What do you sell?</label><input {...bits("sells")} required maxLength={300} />{note("sells")}</p>
      <p>
        <label htmlFor="industry">Closest industry</label>
        <select {...bits("industry")} required defaultValue="">
          <option value="" disabled>Pick one</option>
          {INDUSTRIES.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
          <option value="other">Something else</option>
        </select>
        {note("industry")}
      </p>
      <p><label htmlFor="goal">What do you want to advertise first? <small>optional</small></label><textarea {...bits("goal")} rows={3} maxLength={1500} />{note("goal")}</p>
      <p><label htmlFor="reference">A link to an ad or video you like <small>optional</small></label><input {...bits("reference")} inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} />{note("reference")}</p>
      <p><label htmlFor="files">Product photos or a PDF <small>optional, up to three</small></label><input {...bits("files")} type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,application/pdf" />{note("files")}</p>
      <p className="fax" aria-hidden="true"><label htmlFor="fax">Leave this one empty</label><input id="fax" name="fax" tabIndex={-1} autoComplete="off" /></p>
      <input type="hidden" name="like" value={picked.like} />
      <input type="hidden" name="plan" value={picked.plan} />
      <input type="hidden" name="source" />
      <div className="send">
        <button className="button" disabled={busy}>{busy ? "Sending" : "Send me my ad ideas"}</button>
        <p>Free. No card, no call unless you want one. <a href="/privacy">What we do with this</a></p>
      </div>
      <p className="problem" role="alert">{problem || (Object.keys(errors).length ? "A couple of things need fixing above." : "")}</p>
    </form>
  );
}
