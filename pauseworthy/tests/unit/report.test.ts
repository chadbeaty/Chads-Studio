import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { tally } from "@/lib/board";
import { leadSchema, prospectSchema, readLead, removeLead, saveLead, saveProspect, updateLead, type Lead } from "@/lib/leads";
import { outreach } from "@/lib/outreach";
import { asBoard, cleanReport, countOpen, emptyReport, missing, partKey, readOpens, readShared, serveVideo, share, unshare, videoType } from "@/lib/report";
import { folderStore, type Store } from "@/lib/store";

const ad = (brand: string, started: string, idea = "Before and after") => ({ brand, line: "Day 1 to day 28", idea, started, link: "https://www.facebook.com/ads/library/?id=1" });
const idea = { opening: "Read the back of your face oil.", shot: "The label, close up.", ask: "See what's in ours.", why: "You can check it at home." };
const full = { checked: "2027-01-10", ads: [ad("Glow", "2026-06-01"), ad("Dew", "2026-09-01"), ad("Sheen", "2026-12-31", "First-order offer")], seen: ["Two of three lead with a face."], gap: "Nobody shows the label.", ideas: [idea, idea, idea] };

let store: Store;
let lead: Lead;
beforeEach(async () => {
  store = folderStore(mkdtempSync(path.join(tmpdir(), "pw-")));
  lead = await saveProspect(store, prospectSchema.parse({ company: "Ortiz Skin", name: "Dana Ortiz", email: "dana@example.com" }));
  lead = (await updateLead(store, lead.id, { report: cleanReport(full), notes: "They seem desperate" }))!;
});

describe("a report", () => {
  it("counts the days itself", () => {
    expect(asBoard(cleanReport(full)).map((r) => [r.brand, r.days])).toEqual([["Glow", 223], ["Dew", 131], ["Sheen", 10]]);
    expect(tally(asBoard(cleanReport(full)))[0]).toMatchObject({ idea: "Before and after", brands: 2, longest: 223 });
  });
  it("says what's left to do, and nothing once it's done", () => {
    expect(missing(emptyReport()).length).toBeGreaterThan(4);
    expect(missing(cleanReport(full))).toEqual([]);
    expect(missing(cleanReport({ ...full, ads: [...full.ads.slice(0, 2), ad("Late", "2027-02-01")] })).join()).toContain("after the day you checked");
  });
  it("survives junk, and drops links that could run code", () => {
    expect(cleanReport(null)).toEqual(emptyReport());
    expect(cleanReport({ ads: "no", ideas: 4, video: { parts: [-1], type: "text/html" } })).toEqual(emptyReport());
    expect(cleanReport({ ads: [{ brand: "X", link: "javascript:alert(1)" }] }).ads[0].link).toBe("");
  });
});

describe("the private link", () => {
  it("opens with the right code only, and never carries our notes", async () => {
    const token = await share(store, lead);
    expect(token).toMatch(/^[\w-]{22}$/);
    const page = await readShared(store, token);
    expect(page).toMatchObject({ company: "Ortiz Skin", id: lead.id });
    expect(JSON.stringify(page)).not.toMatch(/desperate|dana@example/);
    for (const guess of ["", "x", token.slice(1), `${token.slice(0, -1)}!`, "../leads/x"]) expect(await readShared(store, guess), guess).toBeNull();
  });
  it("won't share something half done", async () => {
    await expect(share(store, { ...lead, report: emptyReport() })).rejects.toThrow();
  });
  it("keeps its address when the report changes, and dies when it's turned off", async () => {
    const token = await share(store, lead);
    const again = await share(store, { ...lead, token, report: { ...lead.report, gap: "Something new" } });
    expect(again).toBe(token);
    expect((await readShared(store, token))!.report.gap).toBe("Something new");
    await unshare(store, token);
    expect(await readShared(store, token)).toBeNull();
    expect(await countOpen(store, token)).toBe(false);
  });
  it("counts opens", async () => {
    const token = await share(store, lead);
    await countOpen(store, token);
    await countOpen(store, token);
    expect((await readOpens(store, token)).count).toBe(2);
  });
  it("goes away with the company", async () => {
    const token = await share(store, lead);
    await updateLead(store, lead.id, { token });
    await store.put(partKey(lead.id, 0), "x", "application/octet-stream");
    await removeLead(store, lead.id);
    expect([await readLead(store, lead.id), await readShared(store, token), await store.get(partKey(lead.id, 0))]).toEqual([null, null, null]);
  });
});

describe("the sample video", () => {
  const video = { parts: [4, 4, 2], type: "video/mp4" as const };
  beforeEach(async () => {
    for (const [n, t] of ["0123", "4567", "89"].entries()) await store.put(partKey(lead.id, n), t, "application/octet-stream");
  });
  it("plays back as one file", async () => {
    const res = serveVideo(store, lead.id, video, null);
    expect([res.status, res.headers.get("content-length"), await res.text()]).toEqual([200, "10", "0123456789"]);
  });
  it("lets a phone skip around", async () => {
    for (const [range, text, said] of [["bytes=0-1", "01", "bytes 0-1/10"], ["bytes=3-8", "345678", "bytes 3-8/10"], ["bytes=6-", "6789", "bytes 6-9/10"], ["bytes=-3", "789", "bytes 7-9/10"]]) {
      const res = serveVideo(store, lead.id, video, range);
      expect([res.status, res.headers.get("content-range"), await res.text()], range).toEqual([206, said, text]);
    }
    expect(serveVideo(store, lead.id, video, "bytes=50-60").status).toBe(416);
  });
  it("goes by what's in the file", () => {
    expect(videoType(Buffer.from("\0\0\0\x20ftypisom"))).toBe("video/mp4");
    expect(videoType(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))).toBe("video/webm");
    expect(videoType(Buffer.from("\0\0\0\x20ftypheic"))).toBeNull();
    expect(videoType(Buffer.from("<html>"))).toBeNull();
  });
});

describe("the email draft", () => {
  it("only says what the report shows, and gives a way out", () => {
    const mail = outreach(lead, "https://x.test/for/abc");
    expect(mail.subject).toBe("What Glow and Dew keep running");
    expect(mail.body).toContain("Hi Dana,");
    expect(mail.body).toContain("2 of the 3 keep the same idea up: before and after.");
    expect(mail.body).toContain("https://x.test/for/abc");
    expect(mail.body).toMatch(/mailing address[\s\S]*won't write again/);
    expect(mail.body).not.toMatch(/profit|winning|proven|ROAS/i);
  });
  it("reads differently for someone who asked", async () => {
    const asked = await saveLead(store, leadSchema.parse({ name: "Dana Ortiz", email: "dana@example.com", company: "Ortiz Skin", website: "ortizskin.com", sells: "Oil" }));
    const mail = outreach({ ...asked, report: lead.report }, "https://x.test/for/abc");
    expect(mail.body).toContain("Here's the analysis you asked for.");
    expect(mail.body).not.toContain("won't write again");
  });
});
