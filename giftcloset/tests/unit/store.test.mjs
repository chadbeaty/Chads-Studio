import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, KEY } from "../../public/store.js";

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
    data,
  };
}

const at = (iso) => () => new Date(iso);

test("ideas and people survive a reload", () => {
  const storage = memoryStorage();
  const store = createStore(storage, at("2026-12-26T21:14:00"));
  const emma = store.addPerson("Emma", "kid");
  store.addIdea("Lego treehouse", emma.id);

  const again = createStore(storage);
  assert.equal(again.state.people.length, 1);
  assert.equal(again.state.ideas[0].text, "Lego treehouse");
  assert.equal(again.state.ideas[0].personId, emma.id);
  assert.equal(again.state.ideas[0].createdAt, new Date("2026-12-26T21:14:00").toISOString());
  assert.equal(again.state.ideas[0].gotAt, null);
});

test("broken saved data starts an empty list instead of crashing", () => {
  const store = createStore(memoryStorage({ [KEY]: "{not json" }));
  assert.deepEqual(store.state.people, []);
  assert.deepEqual(store.state.ideas, []);
});

test("saved data of the wrong shape starts empty", () => {
  const store = createStore(memoryStorage({ [KEY]: JSON.stringify({ people: "x", ideas: 4 }) }));
  assert.deepEqual(store.state.ideas, []);
});

test("blank ideas are not saved", () => {
  const store = createStore(memoryStorage());
  assert.equal(store.addIdea("   ", null), null);
  assert.equal(store.state.ideas.length, 0);
});

test("removing a person keeps their ideas under Not sure yet", () => {
  const store = createStore(memoryStorage());
  const jack = store.addPerson("Jack", "kid");
  const idea = store.addIdea("Drone", jack.id);
  store.removePerson(jack.id);
  assert.equal(store.state.people.length, 0);
  assert.equal(store.state.ideas.find((i) => i.id === idea.id).personId, null);
});

test("Got it stamps the date and can be undone", () => {
  let now = "2026-12-01T10:00:00";
  const store = createStore(memoryStorage(), () => new Date(now));
  const idea = store.addIdea("Robe", null);
  now = "2026-12-20T18:30:00";
  store.toggleGot(idea.id);
  assert.equal(store.state.ideas[0].gotAt, new Date(now).toISOString());
  store.toggleGot(idea.id);
  assert.equal(store.state.ideas[0].gotAt, null);
});

test("a deleted idea can be put back", () => {
  const store = createStore(memoryStorage());
  store.addIdea("First", null);
  const second = store.addIdea("Second", null);
  const removed = store.removeIdea(second.id);
  assert.equal(store.state.ideas.length, 1);
  store.restoreIdea(removed);
  assert.equal(store.state.ideas.length, 2);
  assert.ok(store.state.ideas.some((i) => i.id === second.id));
});

test("editing an idea saves the change", () => {
  const storage = memoryStorage();
  const store = createStore(storage);
  const sara = store.addPerson("Sara", "wife");
  const idea = store.addIdea("robe", null);
  store.updateIdea(idea.id, { text: "  fuzzy   robe ", personId: sara.id });
  const again = createStore(storage);
  assert.equal(again.state.ideas[0].text, "Fuzzy robe");
  assert.equal(again.state.ideas[0].personId, sara.id);
});

test("renaming a person saves the change; blank names are refused", () => {
  const store = createStore(memoryStorage());
  const p = store.addPerson("  jak ", "kid");
  assert.equal(p.name, "Jak");
  store.updatePerson(p.id, { name: "Jack", kind: "friend" });
  assert.equal(store.state.people[0].name, "Jack");
  assert.equal(store.state.people[0].kind, "friend");
  assert.equal(store.addPerson("  ", "kid"), null);
});

test("new people get the next wrapping paper, round and round", () => {
  const store = createStore(memoryStorage());
  const wraps = ["A", "B", "C", "D", "E", "F", "G"].map((n) => store.addPerson(n, "family").wrap);
  assert.deepEqual(wraps, [0, 1, 2, 3, 4, 5, 0]);
});

test("a bad backup file is refused and the list is left alone", () => {
  const store = createStore(memoryStorage());
  store.addIdea("Keep me", null);
  assert.throws(() => store.importJSON("nope"));
  assert.throws(() => store.importJSON(JSON.stringify({ hello: 1 })));
  assert.equal(store.state.ideas[0].text, "Keep me");
});

test("a backup file loads back in", () => {
  const a = createStore(memoryStorage());
  const emma = a.addPerson("Emma", "kid");
  a.addIdea("Bike", emma.id);
  const b = createStore(memoryStorage());
  b.importJSON(a.exportJSON());
  assert.equal(b.state.ideas[0].text, "Bike");
  assert.equal(b.state.people[0].name, "Emma");
});

test("the text copy lists each person's ideas with dates", () => {
  const store = createStore(memoryStorage(), at("2026-12-26T21:14:00"));
  const emma = store.addPerson("Emma", "kid");
  store.addIdea("Lego treehouse", emma.id);
  const robe = store.addIdea("Robe", null);
  store.toggleGot(robe.id);
  const text = store.exportText();
  assert.match(text, /Emma\n- Lego treehouse \(Dec 26, 2026\)/);
  assert.match(text, /Not sure yet\n- Robe \(Dec 26, 2026\) — got it Dec 26, 2026/);
});

test("date stamps read like a person would write them", async () => {
  const { formatStamp, formatDay } = await import("../../public/store.js");
  const iso = new Date("2026-12-26T21:14:00").toISOString();
  assert.equal(formatStamp(iso), "Sat, Dec 26 · 9:14 PM");
  assert.equal(formatDay(iso), "Dec 26, 2026");
});
