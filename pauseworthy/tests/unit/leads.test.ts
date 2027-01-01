import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { DAILY_CAP, TooMany, fieldErrors, leadSchema, readLead, readLeads, removeLead, saveLead, sniff, toCsv, updateLead } from "@/lib/leads";
import { allow } from "@/lib/limit";
import { folderStore, safeKey, type Store } from "@/lib/store";

const good = { name: "Dana Ortiz", email: " Dana@Example.com ", company: "Ortiz Roofing", sells: "Roof repair", industry: "home-services" };
const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
let store: Store;
beforeEach(() => {
  store = folderStore(mkdtempSync(path.join(tmpdir(), "pw-")));
});

describe("what the form accepts", () => {
  it("tidies what people type", () => {
    const lead = leadSchema.parse({ ...good, website: "ortizroofing.com", name: "  Dana   Ortiz " });
    expect(lead).toMatchObject({ name: "Dana Ortiz", email: "dana@example.com", website: "https://ortizroofing.com/" });
  });
  it("says what's wrong in plain words", () => {
    const bad = leadSchema.safeParse({ name: " ", email: "nope", company: "", sells: "", industry: "space", website: "not a site" });
    expect(Object.keys(fieldErrors(bad.error!)).sort()).toEqual(["company", "email", "industry", "name", "sells", "website"]);
    expect(Object.values(fieldErrors(bad.error!)).join(" ")).not.toMatch(/invalid|expected|string/i);
  });
  it("turns away links that aren't web pages", () => {
    for (const website of ["javascript:alert(1)", "data:text/html,x", "ftp://a.com", "http://localhost"]) expect(leadSchema.safeParse({ ...good, website }).success, website).toBe(false);
  });
  it("ignores made-up plan and ad names instead of failing", () => {
    expect(leadSchema.parse({ ...good, like: "nonsense", plan: "free-forever" })).toMatchObject({ like: undefined, plan: undefined });
  });
});

describe("saving", () => {
  it("keeps the lead and its files, and finds them again", async () => {
    const lead = await saveLead(store, leadSchema.parse(good), [{ name: "../../roof <1>.jpg", body: jpg }]);
    const back = await readLead(store, lead.id);
    expect(back).toMatchObject({ company: "Ortiz Roofing", status: "New", maybeSpam: false });
    expect(back!.files[0].name).not.toMatch(/[/<>]/);
    expect((await store.get(back!.files[0].key))!.body.equals(jpg)).toBe(true);
  });
  it("lists the newest first and puts likely spam last", async () => {
    const at = (h: number) => new Date(Date.UTC(2027, 0, 2, h));
    await saveLead(store, leadSchema.parse({ ...good, company: "First" }), [], at(1));
    await saveLead(store, leadSchema.parse({ ...good, company: "Bot", fax: "http://spam" }), [], at(3));
    await saveLead(store, leadSchema.parse({ ...good, company: "Second" }), [], at(2));
    expect((await readLeads(store)).leads.map((l) => l.company)).toEqual(["Second", "First", "Bot"]);
  });
  it("updates and deletes, files included", async () => {
    const lead = await saveLead(store, leadSchema.parse(good), [{ name: "a.jpg", body: jpg }]);
    await updateLead(store, lead.id, { status: "Talking", notes: "Call Friday" });
    expect(await readLead(store, lead.id)).toMatchObject({ status: "Talking", notes: "Call Friday" });
    await updateLead(store, lead.id, { status: "Hacked" });
    expect((await readLead(store, lead.id))!.status).toBe("Talking");
    await removeLead(store, lead.id);
    expect(await readLead(store, lead.id)).toBeNull();
    expect(await store.get(lead.files[0].key)).toBeNull();
  });
  it("stops at the daily cap", async () => {
    const full: Store = { ...store, list: async () => Array(DAILY_CAP).fill("leads/x.json") };
    await expect(saveLead(full, leadSchema.parse(good), [])).rejects.toBeInstanceOf(TooMany);
  });
  it("won't touch anything outside its own folders", async () => {
    for (const k of ["../etc/passwd", "leads/../../x", "other/x", "files/a b"]) expect(safeKey(k), k).toBe(false);
    await expect(readLead(store, "../../x")).rejects.toThrow();
  });
});

describe("files", () => {
  it("are judged by what's inside", () => {
    expect(sniff(jpg)?.type).toBe("image/jpeg");
    expect(sniff(Buffer.from("%PDF-1.7"))?.type).toBe("application/pdf");
    expect(sniff(Buffer.from("<svg onload=alert(1)>"))).toBeNull();
    expect(sniff(Buffer.from("MZ"))).toBeNull();
  });
});

describe("the spreadsheet", () => {
  it("can't smuggle in a formula", async () => {
    const lead = await saveLead(store, leadSchema.parse({ ...good, company: '=HYPERLINK("http://x")' }), []);
    expect(toCsv([lead])).toContain(`"'=HYPERLINK(""http://x"")"`);
  });
});

it("slows down repeat senders, then lets them back in", () => {
  expect([1, 2, 3].map((t) => allow("k", 2, 1000, t))).toEqual([true, true, false]);
  expect(allow("k", 2, 1000, 1500)).toBe(true);
});
