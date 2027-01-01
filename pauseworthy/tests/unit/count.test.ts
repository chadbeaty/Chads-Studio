import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { expect, it } from "vitest";

const code = readFileSync(path.resolve(import.meta.dirname, "../../public/count.js"), "utf8");

type View = { type: string; url: string };
type Win = { va?: (...a: unknown[]) => void; vaq?: unknown[][]; pwTrack: (n: string) => void };

/** Runs count.js on a pretend page, with a stand-in for Vercel's script that reports what would be sent. */
function open(url: string) {
  const location = new URL(url);
  const win = {} as Win;
  const sent: string[] = [];
  const store = new Map<string, string>();
  let clean = (v: View): View | null => v;
  const view = (e: { path?: string } = {}) => {
    expect(e.path, "a path sticks to every later page").toBeUndefined();
    const out = clean({ type: "pageview", url: location.href });
    if (out) sent.push(out.url);
  };
  vm.runInNewContext(code, {
    window: win, location, URL, URLSearchParams, Object,
    sessionStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) },
    document: { referrer: "", addEventListener: () => {}, createElement: () => ({}), head: { append: () => {} } },
  });
  return {
    sent, win, store,
    /** What Vercel's script does when it arrives: catch up on the queue, then count the page. */
    arrive() {
      win.va = (kind, e) => void (kind === "beforeSend" ? (clean = e as typeof clean) : view(e as object));
      for (const call of win.vaq ?? []) win.va(...call);
      view();
    },
    go(to: string) {
      location.href = new URL(to, location).href;
      view();
    },
  };
}

it("counts a tap once, then counts the next page as itself", () => {
  const page = open("https://pw.test/");
  page.arrive();
  page.win.pwTrack("cta-hero");
  page.go("/free-ad-concepts?like=roof-leak");
  expect(page.sent).toEqual(["https://pw.test/", "https://pw.test/event/cta-hero", "https://pw.test/free-ad-concepts"]);
});

it("keeps taps made before the counter has loaded", () => {
  const page = open("https://pw.test/pricing");
  page.win.pwTrack("plan-growth");
  page.arrive();
  expect(page.sent).toEqual(["https://pw.test/event/plan-growth", "https://pw.test/pricing"]);
});

it("drops everything after the question mark, and refuses odd tap names", () => {
  const page = open("https://pw.test/?from=chicago&email=private@example.com");
  page.arrive();
  page.win.pwTrack("private@example.com");
  expect(page.sent).toEqual(["https://pw.test/"]);
  expect(page.store.get("pw:came")).toBe("chicago (landed on /)");
});

it("counts nothing on the private page or on a local copy", () => {
  for (const url of ["https://pw.test/desk", "http://localhost:3000/"]) expect(open(url).win.va, url).toBeUndefined();
});

it("never sends the address of a private report", () => {
  const page = open("https://pw.test/for/AbCdEfGhIjKlMnOpQrStUv");
  page.arrive();
  expect(page.sent).toEqual(["https://pw.test/for"]);
  expect([...page.store.values()].join()).not.toContain("AbCd");
});
