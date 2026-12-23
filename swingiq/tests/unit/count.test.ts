import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(join(__dirname, "../..", f), "utf8");

type View = { type: string; url: string };
type Setup = { url: string; cookie?: string; native?: boolean };

/** Run public/site/count.js on a pretend page. Returns what it loads and how it reports a view of an address. */
function open({ url, cookie = "", native = false }: Setup) {
  const loaded: string[] = [];
  const window: Record<string, unknown> & { vaq?: unknown[][] } = native ? { Capacitor: { isNativePlatform: () => true } } : {};
  const document = { cookie, createElement: () => ({ src: "" }), head: { append: (s: { src: string }) => loaded.push(s.src) } };
  const performance = { getEntriesByType: () => [{ name: url }] };
  vm.runInNewContext(read("public/site/count.js"), { window, document, performance, URL, location: new URL(url) });
  const clean = window.vaq?.map((a) => Array.from(a)).find((a) => a[0] === "beforeSend")?.[1] as ((e: View) => View | null) | undefined;
  return { loaded, view: (u: string) => clean!({ type: "pageview", url: u })?.url ?? null };
}
const home = "https://getgapper.com";

describe("the visitor counter", () => {
  it("runs on getgapper.com only: not on test copies, and not in the iPhone app", () => {
    expect(open({ url: `${home}/guide` }).loaded).toEqual(["/_vercel/insights/script.js"]);
    expect(open({ url: "http://localhost:3100/guide" }).loaded).toEqual([]);
    expect(open({ url: "https://swingiq-live-abc.vercel.app/guide" }).loaded).toEqual([]);
    expect(open({ url: "https://notgetgapper.com/guide" }).loaded).toEqual([]);
    expect(open({ url: `${home}/guide`, native: true }).loaded).toEqual([]);
  });

  it("sends the page and nothing else from the address", () => {
    const { view } = open({ url: `${home}/guide` });
    expect(view(`${home}/slowpitch-bats?q=freak&stamp=USSSA`)).toBe(`${home}/slowpitch-bats`);
    expect(view(`${home}/auth/reset?code=secret#access_token=secret`)).toBe(`${home}/auth/reset`);
    expect(view(`${home}/swings/3f0c9a4e-1111-4222-8333-abcdefabcdef`)).toBe(`${home}/swings/one`);
    expect(view(`${home}/swings`)).toBe(`${home}/swings`);
    expect(view(`${home}/slowpitch-bats/miken`)).toBe(`${home}/slowpitch-bats/miken`);
  });

  it("leaves out the hidden lab pages", () => {
    expect(open({ url: `${home}/guide` }).view(`${home}/lab/hips`)).toBeNull();
  });

  it("tells the app apart from the landing page, which share an address", () => {
    expect(open({ url: `${home}/` }).view(`${home}/`)).toBe(`${home}/`);
    expect(open({ url: `${home}/`, cookie: "a=1; gapper_hitter=1" }).view(`${home}/`)).toBe(`${home}/app`);
  });

  it("counts a tagged link once, even after the page has tidied its address", () => {
    const { view } = open({ url: `${home}/slowpitch-bats?from=Chicago-Softball&fbclid=abc` });
    expect(view(`${home}/slowpitch-bats`)).toBe(`${home}/slowpitch-bats/from-chicago-softball`);
    expect(view(`${home}/slowpitch-bats/miken`)).toBe(`${home}/slowpitch-bats/miken`);
    expect(view(`${home}/slowpitch-bats`)).toBe(`${home}/slowpitch-bats`);
    expect(open({ url: `${home}/?from=reddit` }).view(`${home}/`)).toBe(`${home}/from-reddit`);
  });

  it("ignores a tag that isn't a short plain word", () => {
    for (const tag of ["me@example.com", "a b", "x".repeat(31), "../start", ""]) {
      const url = `${home}/slowpitch-bats?from=${encodeURIComponent(tag)}`;
      expect(open({ url }).view(url)).toBe(`${home}/slowpitch-bats`);
    }
  });

  it("is on the landing page, the sample report and every app page, and the privacy page says so", () => {
    for (const f of ["public/site/index.html", "public/site/sample.html", "src/app/layout.tsx"]) expect(read(f)).toContain("/site/count.js");
    expect(read("src/app/privacy/page.tsx")).toContain("We count visits.");
  });
});
