// Saves people and ideas on this phone, and makes backups.
import { tidy } from "./parse.js";

export const KEY = "giftcloset:v1";
export const KINDS = ["kid", "wife", "friend", "family"];
export const WRAPS = 6;

function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function empty() {
  return { version: 1, people: [], ideas: [], wrapNext: 0 };
}

const isText = (v) => typeof v === "string" && v.trim() !== "";
const isDate = (v) => typeof v === "string" && !Number.isNaN(Date.parse(v));

// Checks a saved or backed-up list; returns a clean copy or null.
function normalize(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (!Array.isArray(raw.people) || !Array.isArray(raw.ideas)) return null;
  const people = raw.people
    .filter((p) => p && isText(p.id) && isText(p.name))
    .map((p, i) => ({
      id: p.id,
      name: tidy(p.name),
      kind: KINDS.includes(p.kind) ? p.kind : "family",
      wrap: Number.isInteger(p.wrap) ? ((p.wrap % WRAPS) + WRAPS) % WRAPS : i % WRAPS,
    }));
  const ids = new Set(people.map((p) => p.id));
  const ideas = raw.ideas
    .filter((d) => d && isText(d.id) && isText(d.text) && isDate(d.createdAt))
    .map((d) => ({
      id: d.id,
      text: tidy(d.text),
      personId: ids.has(d.personId) ? d.personId : null,
      createdAt: d.createdAt,
      gotAt: isDate(d.gotAt) ? d.gotAt : null,
    }));
  const wrapNext = Number.isInteger(raw.wrapNext) ? raw.wrapNext : people.length;
  return { version: 1, people, ideas: sortIdeas(ideas), wrapNext };
}

function sortIdeas(ideas) {
  return ideas.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createStore(storage, now = () => new Date()) {
  let state = empty();
  try {
    state = normalize(JSON.parse(storage.getItem(KEY))) ?? empty();
  } catch {
    state = empty();
  }

  const save = () => storage.setItem(KEY, JSON.stringify(state));
  const idea = (id) => state.ideas.find((d) => d.id === id);

  return {
    get state() {
      return state;
    },

    addPerson(name, kind) {
      const clean = tidy(name);
      if (!clean) return null;
      const person = {
        id: newId(),
        name: clean,
        kind: KINDS.includes(kind) ? kind : "family",
        wrap: state.wrapNext % WRAPS,
      };
      state.wrapNext += 1;
      state.people.push(person);
      save();
      return person;
    },

    updatePerson(id, patch) {
      const person = state.people.find((p) => p.id === id);
      if (!person) return null;
      if (patch.name !== undefined && tidy(patch.name)) person.name = tidy(patch.name);
      if (KINDS.includes(patch.kind)) person.kind = patch.kind;
      save();
      return person;
    },

    removePerson(id) {
      state.people = state.people.filter((p) => p.id !== id);
      for (const d of state.ideas) if (d.personId === id) d.personId = null;
      save();
    },

    addIdea(text, personId) {
      const clean = tidy(text);
      if (!clean) return null;
      const known = state.people.some((p) => p.id === personId);
      const added = {
        id: newId(),
        text: clean,
        personId: known ? personId : null,
        createdAt: now().toISOString(),
        gotAt: null,
      };
      state.ideas.unshift(added);
      sortIdeas(state.ideas);
      save();
      return added;
    },

    updateIdea(id, patch) {
      const d = idea(id);
      if (!d) return null;
      if (patch.text !== undefined && tidy(patch.text)) d.text = tidy(patch.text);
      if (patch.personId !== undefined) {
        d.personId = state.people.some((p) => p.id === patch.personId) ? patch.personId : null;
      }
      save();
      return d;
    },

    toggleGot(id) {
      const d = idea(id);
      if (!d) return null;
      d.gotAt = d.gotAt ? null : now().toISOString();
      save();
      return d;
    },

    removeIdea(id) {
      const d = idea(id);
      if (!d) return null;
      state.ideas = state.ideas.filter((x) => x.id !== id);
      save();
      return d;
    },

    restoreIdea(removed) {
      if (!removed || idea(removed.id)) return;
      const known = state.people.some((p) => p.id === removed.personId);
      state.ideas.push({ ...removed, personId: known ? removed.personId : null });
      sortIdeas(state.ideas);
      save();
    },

    exportJSON() {
      return JSON.stringify({ app: "Gift Closet", savedAt: now().toISOString(), ...state }, null, 2);
    },

    importJSON(json) {
      let parsed;
      try {
        parsed = JSON.parse(json);
      } catch {
        throw new Error("That file isn't a Gift Closet backup.");
      }
      const clean = normalize(parsed);
      if (!clean) throw new Error("That file isn't a Gift Closet backup.");
      state = clean;
      save();
    },

    exportText() {
      const groups = [...state.people.map((p) => ({ id: p.id, name: p.name })), { id: null, name: "Not sure yet" }];
      const parts = ["Gift Closet: gift ideas"];
      for (const g of groups) {
        const mine = state.ideas.filter((d) => d.personId === g.id);
        if (!mine.length) continue;
        const lines = mine.map((d) => {
          const got = d.gotAt ? ` — got it ${formatDay(d.gotAt)}` : "";
          return `- ${d.text} (${formatDay(d.createdAt)})${got}`;
        });
        parts.push(`${g.name}\n${lines.join("\n")}`);
      }
      return parts.join("\n\n");
    },
  };
}

// "Dec 26, 2026"
export function formatDay(iso) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// "Sat, Dec 26 · 9:14 PM"
export function formatStamp(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day} · ${time}`;
}
