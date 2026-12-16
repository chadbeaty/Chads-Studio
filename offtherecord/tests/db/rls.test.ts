import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TestDb, canConnect } from "./harness";

const reachable = await canConnect();
const d = reachable ? describe : describe.skip;

const run = (id: string, user: string | null, anon: string, extra: Partial<Record<string, unknown>> = {}) => {
  const r = { scenario: "iran-endgame", mode: "whatif", ending: "accord", tone: "triumph", splash: "PEACE", score: 900, day: null, picks: null, predictions: null, ...extra };
  return [
    "insert into runs (id, user_id, anon, scenario, mode, ending, tone, splash, score, day, picks, predictions) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)",
    [id, user, anon, r.scenario, r.mode, r.ending, r.tone, r.splash, r.score, r.day, r.picks === null ? null : JSON.stringify(r.picks), r.predictions === null ? null : JSON.stringify(r.predictions)],
  ] as [string, unknown[]];
};

d("Off the Record: Row Level Security and server functions", () => {
  const db = new TestDb();
  let ann: { id: string };
  let ben: { id: string };
  const runA = randomUUID();
  const runB = randomUUID();

  beforeAll(async () => {
    await db.setup();
    ann = await db.createUser();
    ben = await db.createUser();
    await db.as("service", ...run(runA, ann.id, "anon-ann-0001"));
    await db.as("service", ...run(runB, ben.id, "anon-ben-0001", { ending: "brink", splash: "OOPS", score: 100 }));
    await db.as("service", "insert into scenarios (id, data, status) values ('pub-one', '{\"title\":\"Pub\"}', 'published'), ('draft-one', '{\"title\":\"Draft\"}', 'draft')");
  });
  afterAll(async () => {
    await db.teardown();
  });

  it("creates a player profile for every new account, as a plain player", async () => {
    const [p] = await db.as<{ role: string; suspended: boolean }>(ann, "select role, suspended from profiles where id = $1", [ann.id]);
    expect(p).toEqual({ role: "player", suspended: false });
  });

  it("players can't promote themselves or edit profiles directly", async () => {
    await expect(db.as(ann, "update profiles set role = 'admin' where id = $1", [ann.id])).rejects.toThrow();
    await expect(db.as(ann, "insert into profiles (id, role) values ($1, 'admin')", [randomUUID()])).rejects.toThrow();
    expect(await db.as(ann, "select * from profiles where id = $1", [ben.id])).toHaveLength(0);
  });

  it("scores can't be written from a browser: only the server inserts runs", async () => {
    await expect(db.as(ann, ...run(randomUUID(), ann.id, "anon-ann-0001", { score: 99999 }))).rejects.toThrow();
    await expect(db.as("anon", ...run(randomUUID(), null, "anon-xyz-0001"))).rejects.toThrow();
    await expect(db.as(ann, "update runs set score = 99999 where id = $1", [runA])).rejects.toThrow();
  });

  it("players see their own runs only; visitors see none", async () => {
    const mine = await db.as<{ id: string }>(ann, "select id from runs");
    expect(mine.map((r) => r.id)).toEqual([runA]);
    expect(await db.as("anon", "select * from runs")).toHaveLength(0);
  });

  it("published content is public; drafts are not", async () => {
    const rows = await db.as<{ id: string }>("anon", "select id from scenarios order by id");
    expect(rows.map((r) => r.id)).toEqual(["pub-one"]);
    await expect(db.as(ann, "insert into scenarios (id, data, status) values ('evil', '{}', 'published')")).rejects.toThrow();
    await expect(db.as(ann, "update scenarios set status = 'published' where id = 'draft-one'")).rejects.toThrow();
  });

  it("votes, reports, events and the audit log are server-only", async () => {
    for (const t of ["votes", "reports", "events", "moderation_actions", "rate_hits"]) {
      await expect(db.as(ann, `select * from ${t}`)).rejects.toThrow();
      await expect(db.as("anon", `select * from ${t}`)).rejects.toThrow();
    }
    await expect(db.as("anon", "insert into events (name, anon) values ('visit', 'anon-xyz-0001')")).rejects.toThrow();
  });

  it("server functions can't be called from a browser", async () => {
    await expect(db.as(ann, "select rankings()")).rejects.toThrow();
    await expect(db.as("anon", "select admin_analytics()")).rejects.toThrow();
    await expect(db.as(ann, "select rate_check('x', 1, 60)")).rejects.toThrow();
    await expect(db.as(ann, "select prediction_points($1, '')", [ann.id])).rejects.toThrow();
  });

  it("one Daily Crisis result per device and per account", async () => {
    await db.as("service", ...run(randomUUID(), ann.id, "anon-ann-0001", { day: "2026-12-10" }));
    await expect(db.as("service", ...run(randomUUID(), null, "anon-ann-0001", { day: "2026-12-10" }))).rejects.toThrow();
    await expect(db.as("service", ...run(randomUUID(), ann.id, "anon-other-001", { day: "2026-12-10" }))).rejects.toThrow();
  });

  it("rate_check allows up to the limit in a window", async () => {
    const got: boolean[] = [];
    for (let i = 0; i < 4; i++) got.push((await db.as<{ ok: boolean }>("service", "select rate_check('t:1', 3, 3600) as ok"))[0].ok);
    expect(got).toEqual([true, true, true, false]);
  });

  it("community numbers come from real runs and votes", async () => {
    await db.as("service", "insert into votes (run_id, voter, verdict) values ($1, 'anon-ben-0001', 'genius'), ($1, 'anon-cat-0001', 'genius'), ($1, 'anon-dan-0001', 'lucky')", [runA]);
    const [{ community_run: c }] = await db.as<{ community_run: { total: number; sameEnding: number; verdicts: Record<string, number>; mine: string } }>(
      "service",
      "select community_run('iran-endgame', $1, null, 'anon-ben-0001')",
      [runA],
    );
    expect(c.total).toBe(3);
    expect(c.sameEnding).toBe(67);
    expect(c.verdicts).toEqual({ genius: 2, lucky: 1 });
    expect(c.mine).toBe("genius");
    const [{ rankings: r }] = await db.as<{ rankings: { verdicts: { verdict: string; votes: number }[]; popular: { plays: number }[] } }>("service", "select rankings()");
    expect(r.verdicts[0]).toMatchObject({ verdict: "genius", votes: 2 });
    expect(r.popular[0].plays).toBe(3);
  });

  it("prediction points count matches with the finished day's majority", async () => {
    const day = "2026-12-01";
    const picks = (a: string, b: string) => [{ choice: a }, { choice: b }];
    await db.as("service", ...run(randomUUID(), null, "anon-p1-00001", { day, picks: picks("x", "y") }));
    await db.as("service", ...run(randomUUID(), null, "anon-p2-00001", { day, picks: picks("x", "z") }));
    await db.as("service", ...run(randomUUID(), null, "anon-p3-00001", { day, picks: picks("w", "z"), predictions: [{ round: 0, guess: "x" }, { round: 1, guess: "y" }] }));
    const [{ p }] = await db.as<{ p: number }>("service", "select prediction_points(null, 'anon-p3-00001') as p");
    expect(p).toBe(10);
  });

  it("admin analytics counts the journey and return visits", async () => {
    await db.owner("insert into events (name, anon, created_at) values ('visit', 'anon-a-000001', now() - interval '8 days'), ('game_start', 'anon-a-000001', now() - interval '8 days'), ('game_complete', 'anon-a-000001', now() - interval '8 days'), ('visit', 'anon-a-000001', now() - interval '7 days'), ('visit', 'anon-b-000001', now() - interval '8 days')");
    const [{ admin_analytics: a }] = await db.as<{ admin_analytics: Record<string, unknown> }>("service", "select admin_analytics()");
    expect(a.visitors).toBe(2);
    expect(a.firstGameCompleted).toBe(1);
    expect(a.d1).toEqual({ cohort: 2, returned: 1 });
    expect(a.d7).toEqual({ cohort: 2, returned: 0 });
  });
});
