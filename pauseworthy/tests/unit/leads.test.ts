import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { DAILY_CAP, TooMany, ahead, fieldErrors, fresh, leadSchema, personalEmail, prospectSchema, readLead, readLeads, removeLead, saveLead, saveProspect, toCsv, updateLead } from "@/lib/leads";
import { allow } from "@/lib/limit";
import { folderStore, safeKey, type Store } from "@/lib/store";

const good = { name: "Dana Ortiz", email: " Dana@Example.com ", company: "Ortiz Skin", website: "ortizskin.com", sells: "Face oil" };
let store: Store;
beforeEach(() => {
  store = folderStore(mkdtempSync(path.join(tmpdir(), "pw-")));
});

describe("what the form accepts", () => {
  it("tidies what people type", () => {
    const lead = leadSchema.parse({ ...good, name: "  Dana   Ortiz ", goals: ["Launch a product"] });
    expect(lead).toMatchObject({ name: "Dana Ortiz", email: "dana@example.com", website: "https://ortizskin.com/", goals: ["Launch a product"] });
  });
  it("says what's wrong in plain words", () => {
    const bad = leadSchema.safeParse({ name: " ", email: "nope", company: "", sells: "", website: "" });
    expect(Object.keys(fieldErrors(bad.error!)).sort()).toEqual(["company", "email", "name", "sells", "website"]);
    expect(Object.values(fieldErrors(bad.error!)).join(" ")).not.toMatch(/invalid|expected|string/i);
  });
  it("turns away links that aren't web pages", () => {
    for (const website of ["javascript:alert(1)", "data:text/html,x", "ftp://a.com", "http://localhost", "not a site"]) expect(leadSchema.safeParse({ ...good, website }).success, website).toBe(false);
  });
  it("ignores made-up choices instead of failing", () => {
    expect(leadSchema.parse({ ...good, like: "nonsense", plan: "free-forever", industry: "space", spend: "a billion", goals: ["World peace"] })).toMatchObject({ like: undefined, plan: undefined, industry: undefined, spend: undefined, goals: [] });
  });
  it("spots a personal email address", () => {
    expect(personalEmail("dana@gmail.com")).toBe(true);
    expect(personalEmail("dana@ortizskin.com")).toBe(false);
  });
});

describe("saving", () => {
  it("keeps a request and finds it again", async () => {
    const lead = await saveLead(store, leadSchema.parse(good));
    expect(await readLead(store, lead.id)).toMatchObject({ company: "Ortiz Skin", status: "New", origin: "form", maybeSpam: false, token: "" });
  });
  it("keeps a company we found with nothing but its name", async () => {
    const lead = await saveProspect(store, prospectSchema.parse({ company: "Somebody New" }));
    expect(lead).toMatchObject({ origin: "outbound", email: "", website: "", status: "New" });
    expect(prospectSchema.safeParse({ company: "X", email: "nope" }).success).toBe(false);
  });
  it("opens records saved by the first version of the site", () => {
    const old = { id: "2027-01-01T000000-00000000", at: "2027-01-01T00:00:00Z", name: "Old", company: "Old Co", status: "Ideas sent", reference: "https://x.com/" };
    expect(fresh(old as never)).toMatchObject({ status: "Sent", goals: [], origin: "form", files: [], token: "", report: { ads: [], video: null } });
    expect(fresh({ ...old, status: "Client" } as never).status).toBe("Pilot");
  });
  it("lists the newest first and puts likely spam last", async () => {
    const at = (h: number) => new Date(Date.UTC(2027, 0, 2, h));
    await saveLead(store, leadSchema.parse({ ...good, company: "First" }), at(1));
    await saveLead(store, leadSchema.parse({ ...good, company: "Bot", fax: "http://spam" }), at(3));
    await saveLead(store, leadSchema.parse({ ...good, company: "Second" }), at(2));
    expect((await readLeads(store)).leads.map((l) => l.company)).toEqual(["Second", "First", "Bot"]);
  });
  it("updates and deletes", async () => {
    const lead = await saveLead(store, leadSchema.parse(good));
    await updateLead(store, lead.id, { status: "Talking", notes: "Call Friday" });
    expect(await readLead(store, lead.id)).toMatchObject({ status: "Talking", notes: "Call Friday" });
    await updateLead(store, lead.id, { status: "Hacked" });
    expect((await readLead(store, lead.id))!.status).toBe("Talking");
    await removeLead(store, lead.id);
    expect(await readLead(store, lead.id)).toBeNull();
  });
  it("moves a company forward, never back", () => {
    expect(ahead("New", "Researching")).toBe("Researching");
    expect(ahead("Pilot", "Report ready")).toBe("Pilot");
    expect(ahead("Not a fit", "Talking")).toBe("Not a fit");
  });
  it("stops at the daily cap", async () => {
    const full: Store = { ...store, list: async () => Array(DAILY_CAP).fill("leads/x.json") };
    await expect(saveLead(full, leadSchema.parse(good))).rejects.toBeInstanceOf(TooMany);
  });
  it("won't touch anything outside its own folders", async () => {
    for (const k of ["../etc/passwd", "leads/../../x", "other/x", "files/a b"]) expect(safeKey(k), k).toBe(false);
    expect(await readLead(store, "../../x")).toBeNull();
  });
});

describe("the spreadsheet", () => {
  it("can't smuggle in a formula", async () => {
    const lead = await saveLead(store, leadSchema.parse({ ...good, company: '=HYPERLINK("http://x")' }));
    expect(toCsv([lead])).toContain(`"'=HYPERLINK(""http://x"")"`);
  });
});

it("slows down repeat senders, then lets them back in", () => {
  expect([1, 2, 3].map((t) => allow("k", 2, 1000, t))).toEqual([true, true, false]);
  expect(allow("k", 2, 1000, 1500)).toBe(true);
});
