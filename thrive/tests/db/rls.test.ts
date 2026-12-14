import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TestDb, canConnect } from "./harness";

const reachable = await canConnect();
const d = reachable ? describe : describe.skip;

const kid = (id: string, fid: string, name = "Maya"): [string, unknown[]] => [
  `insert into children (id, family_id, name, dob, pencil) values ($1, $2, $3, '2022-09-01', 'tomato')`,
  [id, fid, name],
];

d("Thrive family data and Row Level Security", () => {
  const db = new TestDb();
  let mom: { id: string };
  let dad: { id: string };
  let stranger: { id: string };
  let fam: string;
  let otherFam: string;

  beforeAll(async () => {
    await db.setup();
    mom = await db.createUser();
    dad = await db.createUser();
    stranger = await db.createUser();
    [{ create_family: fam }] = await db.as<{ create_family: string }>(mom, "select create_family('The Lees')");
    [{ create_family: otherFam }] = await db.as<{ create_family: string }>(stranger, "select create_family('Other')");
    await db.as(mom, ...kid("child-maya-0001", fam));
    await db.as(mom, "insert into activity_events (id, family_id, child_id, activity_id, type, date, at) values ('event-0000001', $1, 'child-maya-0001', 'ef-freeze-dance', 'done', '2026-12-14', now())", [fam]);
    await db.as(mom, "insert into family_prefs (family_id, minutes, missing) values ($1, 15, '{coins}')", [fam]);
  });

  afterAll(async () => {
    await db.teardown();
  });

  it("create_family is idempotent and my_family finds it", async () => {
    const [{ create_family }] = await db.as<{ create_family: string }>(mom, "select create_family('Again')");
    expect(create_family).toBe(fam);
    const [{ my_family }] = await db.as<{ my_family: string }>(mom, "select my_family()");
    expect(my_family).toBe(fam);
  });

  it("other families and anonymous visitors see nothing", async () => {
    expect(await db.as(stranger, "select * from children")).toHaveLength(0);
    expect(await db.as(stranger, "select * from activity_events")).toHaveLength(0);
    expect(await db.as(stranger, "select * from family_prefs where family_id = $1", [fam])).toHaveLength(0);
    expect(await db.as(stranger, "select * from families where id = $1", [fam])).toHaveLength(0);
    await expect(db.as("anon", "select * from children")).rejects.toThrow();
    await expect(db.as("anon", "select my_family()")).rejects.toThrow();
  });

  it("nobody can write into another family", async () => {
    await expect(db.as(stranger, ...kid("child-spy-00001", fam, "Spy"))).rejects.toThrow();
    const changed = await db.as(stranger, "update children set name = 'Hacked' where id = 'child-maya-0001' returning id");
    expect(changed).toHaveLength(0);
    // An event can't point at another family's child, even from inside your own family.
    await expect(
      db.as(stranger, "insert into activity_events (id, family_id, child_id, activity_id, type, date, at) values ('event-spy0001', $1, 'child-maya-0001', 'x', 'done', '2026-12-14', now())", [otherFam]),
    ).rejects.toThrow();
  });

  it("parents can't hard-delete rows or edit memberships directly", async () => {
    await expect(db.as(mom, "delete from children where id = 'child-maya-0001'")).rejects.toThrow();
    await expect(db.as(mom, "insert into family_members (family_id, user_id) values ($1, $2)", [fam, stranger.id])).rejects.toThrow();
    await expect(db.as(mom, "select * from family_invites")).rejects.toThrow();
  });

  it("rejects bad data", async () => {
    await expect(db.as(mom, "insert into children (id, family_id, name, dob, pencil) values ('child-long-0001', $1, repeat('x', 30), '2022-01-01', 'tomato')", [fam])).rejects.toThrow();
    await expect(db.as(mom, "insert into children (id, family_id, name, dob, pencil) values ('child-pink-0001', $1, 'Ok', '2022-01-01', 'pink')", [fam])).rejects.toThrow();
    await expect(db.as(mom, "insert into family_prefs (family_id, minutes) values ($1, 45) on conflict (family_id) do update set minutes = 45", [fam])).rejects.toThrow();
  });

  it("a co-parent joins with a one-time invite and sees the same family", async () => {
    const [{ create_invite: token }] = await db.as<{ create_invite: string }>(mom, "select create_invite()");
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    // Only the hash is stored.
    const [stored] = await db.owner<{ n: number }>("select count(*)::int as n from family_invites where token_hash = sha256(convert_to($1, 'UTF8'))", [token]);
    expect(stored.n).toBe(1);
    const [plain] = await db.owner<{ n: number }>("select count(*)::int as n from family_invites where encode(token_hash, 'escape') like '%' || $1 || '%'", [token]);
    expect(plain.n).toBe(0);

    await expect(db.as(dad, "select accept_invite('wrong-token')")).rejects.toThrow(/expired|used/);
    await db.as(dad, "select create_family('Dad solo')"); // dad had made his own family first; joining replaces it
    const [{ accept_invite }] = await db.as<{ accept_invite: string }>(dad, "select accept_invite($1)", [token]);
    expect(accept_invite).toBe(fam);
    expect(await db.as(dad, "select * from children")).toHaveLength(1);
    const emails = await db.as<{ email: string; role: string }>(dad, "select * from family_member_emails()");
    expect(emails.map((e) => e.role)).toEqual(["owner", "parent"]);

    // Used once only.
    await expect(db.as(stranger, "select accept_invite($1)", [token])).rejects.toThrow();
    // Dad's new event is visible to mom.
    await db.as(dad, "insert into activity_events (id, family_id, child_id, activity_id, type, date, at) values ('event-dad00001', $1, 'child-maya-0001', 'lang-what-next', 'done', '2026-12-14', now())", [fam]);
    expect(await db.as(mom, "select * from activity_events where id = 'event-dad00001'")).toHaveLength(1);
  });

  it("a parent already sharing a family can't be pulled into another", async () => {
    const [{ create_invite: token }] = await db.as<{ create_invite: string }>(stranger, "select create_invite()");
    await expect(db.as(dad, "select accept_invite($1)", [token])).rejects.toThrow(/already share/);
  });

  it("deleting an account keeps the family for the remaining parent, and the last parent takes the data with them", async () => {
    await db.as(mom, "select delete_my_account()");
    expect(await db.owner("select * from auth.users where id = $1", [mom.id])).toHaveLength(0);
    const [{ role }] = await db.as<{ role: string }>(dad, "select role from family_members where user_id = $1", [dad.id]);
    expect(role).toBe("owner");
    expect(await db.as(dad, "select * from children")).toHaveLength(1);

    await db.as(dad, "select delete_my_account()");
    expect(await db.owner("select * from families where id = $1", [fam])).toHaveLength(0);
    expect(await db.owner("select * from children where family_id = $1", [fam])).toHaveLength(0);
  });
});
