import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendEmails } from "@/lib/email";
import type { Lead } from "@/lib/leads";
import { DAYS, deskReady, newSession, passwordOk, sessionOk } from "@/lib/session";

const lead = { id: "x", at: "", name: "Dana Ortiz", email: "dana@example.com", company: "Ortiz Roofing", website: "", sells: "Roofs", industry: "home-services", goal: "", reference: "", source: "", files: [], status: "New", notes: "", maybeSpam: false } as Lead;

beforeEach(() => {
  vi.stubEnv("ADMIN_PASSWORD", "a-long-enough-password");
  vi.stubEnv("SESSION_SECRET", "s".repeat(40));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("signing in", () => {
  it("needs the right password", () => {
    expect(passwordOk("a-long-enough-password")).toBe(true);
    expect(passwordOk("")).toBe(false);
    expect(passwordOk("A-long-enough-password")).toBe(false);
  });
  it("lasts a month and can't be forged", () => {
    const t = newSession(0);
    expect(sessionOk(t, 1)).toBe(true);
    expect(sessionOk(t, DAYS * 86_400_000 + 1)).toBe(false);
    expect(sessionOk(`9${t}`, 1)).toBe(false);
    for (const bad of [undefined, "", ".", "1.", "NaN.x"]) expect(sessionOk(bad)).toBe(false);
  });
  it("ends for everyone when the password changes", () => {
    const t = newSession();
    vi.stubEnv("ADMIN_PASSWORD", "another-long-password");
    expect(sessionOk(t)).toBe(false);
  });
  it("stays shut when it hasn't been set up, or the password is weak", () => {
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect(deskReady() || passwordOk("") || sessionOk("1.x")).toBe(false);
    vi.stubEnv("ADMIN_PASSWORD", "short");
    expect(passwordOk("short")).toBe(false);
  });
});

describe("emails", () => {
  const on = () => {
    vi.stubEnv("RESEND_API_KEY", "k");
    vi.stubEnv("EMAIL_FROM", "Pauseworthy <hi@example.com>");
    vi.stubEnv("OWNER_EMAIL", "owner@example.com");
  };
  it("stay off until all three settings exist", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubEnv("RESEND_API_KEY", "k");
    await sendEmails(lead);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("go to the owner and to the person who wrote", async () => {
    on();
    const fetch = vi.fn().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", fetch);
    await sendEmails(lead);
    const mails = fetch.mock.calls.map((c) => JSON.parse(c[1].body));
    expect(mails.map((m) => m.to[0])).toEqual(["owner@example.com", "dana@example.com"]);
    expect(mails[0].reply_to).toBe("dana@example.com");
  });
  it("don't answer likely spam, and never break the form", async () => {
    on();
    const fetch = vi.fn().mockRejectedValue(new Error("down"));
    vi.stubGlobal("fetch", fetch);
    vi.spyOn(console, "error").mockImplementation(() => {});
    await sendEmails({ ...lead, maybeSpam: true });
    expect(fetch).not.toHaveBeenCalled();
    await expect(sendEmails(lead)).resolves.toBeUndefined();
  });
});
