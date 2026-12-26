// Gift Closet: the screen.
import { findPerson, findPrice, tidy } from "./parse.js";
import { createStore, formatStamp, WRAPS } from "./store.js";

const store = createStore(window.localStorage);
const $ = (id) => document.getElementById(id);

const KIND_LABEL = { kid: "Kid", wife: "Wife", friend: "Friend", family: "Family" };
const isIOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let filter = "all"; // "all", "none" or a person's id
let fresh = null; // id of the idea just saved, so only it animates in

// ---------- small helpers ----------

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c);
  return el;
}

function icon(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}

const person = (id) => store.state.people.find((p) => p.id === id);
const wrapClass = (p) => (p ? `wrap-${p.wrap % WRAPS}` : "wrap-none");
const shortDay = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const openCount = (ideas) => ideas.filter((d) => !d.gotAt).length;

function safely(fn) {
  try {
    return fn();
  } catch (err) {
    console.error(err);
    toast("Couldn't save that on this phone. Try again, or send yourself a copy from More.");
    return null;
  }
}

let asked = false;
function keepStorage() {
  if (asked) return;
  asked = true;
  navigator.storage?.persist?.().catch(() => {});
}

// ---------- toast ----------

let toastTimer;
function toast(text, undo) {
  $("toast-text").textContent = text;
  const btn = $("toast-btn");
  btn.hidden = !undo;
  btn.onclick = undo
    ? () => {
        undo();
        $("toast").hidden = true;
      }
    : null;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), undo ? 6000 : 2600);
}

// ---------- render ----------

function render() {
  const { people, ideas } = store.state;
  if (filter !== "all" && filter !== "none" && !person(filter)) filter = "all";
  const firstVisit = !people.length && !ideas.length;
  $("welcome").hidden = !firstVisit;
  $("shelf").hidden = firstVisit;
  $("band").hidden = firstVisit;
  renderShelf();
  renderBand();
  renderIdeas();
}

function roll(cls) {
  return h("span", { class: `roll ${cls}`, "aria-hidden": "true" }, h("span", { class: "roll-end" }));
}

function shelfButton(key, name, cls, count) {
  const on = filter === key;
  return h(
    "button",
    { type: "button", class: `slot${on ? " on" : ""}`, "aria-pressed": String(on), onclick: () => { filter = key; render(); } },
    roll(cls),
    h("span", { class: "slot-name" }, name),
    h("span", { class: `slot-count${count ? "" : " zero"}` }, ` ${count}`),
  );
}

function renderShelf() {
  const { people, ideas } = store.state;
  const shelf = $("shelf");
  const unsorted = ideas.filter((d) => !d.personId);
  const slots = [
    shelfButton("all", "Everyone", "wrap-all", openCount(ideas)),
    ...people.map((p) => shelfButton(p.id, p.name, wrapClass(p), openCount(ideas.filter((d) => d.personId === p.id)))),
    unsorted.length || filter === "none" ? shelfButton("none", "Not sure yet", "wrap-none", openCount(unsorted)) : null,
    h(
      "button",
      { type: "button", class: "slot add", "aria-label": "Add a person", onclick: () => openPersonSheet() },
      h("span", { class: "roll tube", "aria-hidden": "true" }, h("span", { class: "roll-end" }), h("span", { class: "plus" }, "+")),
      h("span", { class: "slot-name" }, "Person"),
    ),
  ];
  shelf.replaceChildren(...slots.filter(Boolean));
  showSelectedRoll(shelf);
}

// Slide the shelf sideways so the chosen roll is in view, without moving the page.
function showSelectedRoll(shelf) {
  const on = shelf.querySelector(".on");
  if (!on) return;
  const left = on.offsetLeft - 16;
  const right = on.offsetLeft + on.offsetWidth + 16 - shelf.clientWidth;
  if (shelf.scrollLeft > left) shelf.scrollLeft = left;
  else if (shelf.scrollLeft < right) shelf.scrollLeft = right;
}

function renderBand() {
  const band = $("band");
  const { ideas } = store.state;
  let name, cls, sub, edit = null;
  if (filter === "all") {
    name = "Everyone";
    cls = "wrap-all";
    sub = `${openCount(ideas)} to get · ${ideas.length - openCount(ideas)} got`;
  } else if (filter === "none") {
    name = "Not sure yet";
    cls = "wrap-none";
    sub = "Ideas with no name on them";
  } else {
    const p = person(filter);
    const mine = ideas.filter((d) => d.personId === p.id);
    name = p.name;
    cls = wrapClass(p);
    sub = `${KIND_LABEL[p.kind]} · ${openCount(mine)} to get`;
    edit = h("button", { type: "button", class: "band-edit", "aria-label": `Edit ${p.name}`, onclick: () => openPersonSheet(p) }, "Edit");
  }
  band.className = `band ${cls}`;
  band.replaceChildren(
    h("div", { class: "ribbon" }, h("h2", { class: "ribbon-name" }, name), h("span", { class: "ribbon-sub" }, sub), edit),
  );
}

function renderIdeas() {
  const { ideas, people } = store.state;
  const shown = ideas.filter((d) => filter === "all" || (filter === "none" ? !d.personId : d.personId === filter));
  const open = shown.filter((d) => !d.gotAt);
  const got = shown.filter((d) => d.gotAt).sort((a, b) => b.gotAt.localeCompare(a.gotAt));

  const nothing = $("nothing");
  const firstVisit = !people.length && !ideas.length;
  nothing.hidden = firstVisit || shown.length > 0;
  if (!nothing.hidden) {
    const p = person(filter);
    nothing.textContent = p
      ? `No ideas for ${p.name} yet. Tap the box and say one.`
      : "Nothing here yet. Tap the box and say an idea.";
  }

  $("ideas").replaceChildren(...open.map((d) => ideaRow(d, false)), ...got.map((d, i) => ideaRow(d, i === 0)));
  fresh = null;
}

function ideaRow(d, firstGot) {
  const p = person(d.personId);
  const price = findPrice(d.text);
  const meta = [h("span", { class: "who" }, p ? p.name : "Not sure yet"), " · ", h("time", { datetime: d.createdAt }, formatStamp(d.createdAt))];
  if (d.gotAt) meta.push(h("span", { class: "got-on" }, ` · Got it ${shortDay(d.gotAt)}`));
  return h(
    "li",
    { class: `idea${d.gotAt ? " is-got" : ""}${firstGot ? " first-got" : ""}${d.id === fresh ? " fresh" : ""}` },
    h("span", { class: `edge ${wrapClass(p)}`, "aria-hidden": "true" }),
    h(
      "button",
      { type: "button", class: "idea-main", "aria-label": `Edit: ${d.text}`, onclick: () => openIdeaSheet(d) },
      h("span", { class: "idea-text" }, d.text),
      h("span", { class: "idea-meta" }, meta),
    ),
    price ? h("span", { class: "price" }, price) : null,
    h(
      "button",
      {
        type: "button",
        class: "got",
        "aria-label": "Got it",
        "aria-pressed": String(Boolean(d.gotAt)),
        onclick: () => {
          const after = safely(() => store.toggleGot(d.id));
          if (!after) return;
          render();
          if (after.gotAt) toast("Nice. Crossed off.", () => { safely(() => store.toggleGot(d.id)); render(); });
        },
      },
      icon(d.gotAt ? "i-boxed" : "i-box"),
    ),
  );
}

// ---------- who chips ----------

function whoChips(container, name, selected) {
  const options = [...store.state.people.map((p) => [p.id, p.name, wrapClass(p)]), ["none", "Not sure yet", "wrap-none"]];
  container.replaceChildren(
    ...options.map(([value, label, cls]) =>
      h(
        "label",
        { class: "chip" },
        h("input", { type: "radio", name, value, checked: value === selected }),
        h("span", {}, h("i", { class: `swatch ${cls}`, "aria-hidden": "true" }), label),
      ),
    ),
  );
}

const pickedWho = (container) => {
  const v = container.querySelector("input:checked")?.value;
  return v && v !== "none" ? v : null;
};

function setWho(container, id) {
  const input = container.querySelector(`input[value="${CSS.escape(id ?? "none")}"]`);
  if (input) input.checked = true;
}

// ---------- idea sheet ----------

const ideaSheet = $("idea-sheet");
const ideaText = $("idea-text");
let editing = null; // idea being edited, or null for a new one
let picked = false; // the person was chosen by hand
let fallbackWho = null;
let rec = null;

function syncIdeaForm() {
  $("idea-save").disabled = !tidy(ideaText.value);
  if (!picked) setWho($("idea-who"), findPerson(ideaText.value, store.state.people) ?? fallbackWho);
}

function setListen(mode, words) {
  const row = $("listen");
  row.hidden = false;
  row.dataset.mode = mode;
  $("mic-btn").hidden = isIOS || !Recognition;
  $("listen-text").replaceChildren(...words);
}

function listen() {
  if (!Recognition) return;
  stopListening();
  try {
    rec = new Recognition();
  } catch {
    rec = null;
    setListen("idle", ["Type your idea."]);
    return;
  }
  rec.lang = navigator.language || "en-US";
  rec.interimResults = true;
  rec.continuous = false;
  const before = ideaText.value.trim() ? `${ideaText.value.trim()} ` : "";
  rec.onresult = (e) => {
    let heard = "";
    for (const r of e.results) heard += r[0].transcript;
    ideaText.value = before + heard;
    syncIdeaForm();
  };
  rec.onerror = (e) => {
    rec = null;
    setListen("idle", [e.error === "not-allowed" || e.error === "service-not-allowed" ? "The mic is blocked. Type it instead." : "Didn't catch that. Tap the mic to try again, or type it."]);
  };
  rec.onend = () => {
    if (!rec) return;
    rec = null;
    setListen("idle", ["Tap the mic to add more, or save it."]);
  };
  try {
    rec.start();
    setListen("listening", ["Listening…"]);
  } catch {
    rec = null;
    setListen("idle", ["Tap the mic to talk, or type it."]);
  }
}

function stopListening() {
  if (!rec) return;
  const r = rec;
  rec = null;
  try {
    r.abort();
  } catch {}
}

function openIdeaSheet(idea = null) {
  editing = idea;
  picked = Boolean(idea);
  fallbackWho = idea ? idea.personId : filter !== "all" && filter !== "none" ? filter : null;
  $("idea-title").textContent = idea ? "Edit idea" : "What's the idea?";
  $("idea-save").textContent = idea ? "Save changes" : "Save idea";
  $("idea-delete").hidden = !idea;
  $("idea-stamp").hidden = !idea;
  if (idea) $("idea-stamp").textContent = `Added ${formatStamp(idea.createdAt)}`;
  ideaText.value = idea ? idea.text : "";
  whoChips($("idea-who"), "who", fallbackWho ?? "none");
  syncIdeaForm();

  ideaSheet.showModal();
  ideaText.focus(); // inside the tap, so iPhone opens the keyboard

  if (idea) {
    $("listen").hidden = true;
  } else if (isIOS) {
    setListen("keyboard", [icon("i-mic"), "Tap the mic on your keyboard and talk."]);
  } else if (Recognition) {
    listen();
  } else {
    setListen("idle", ["Type your idea."]);
  }
}

ideaText.addEventListener("input", syncIdeaForm);
ideaText.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $("idea-form").requestSubmit();
  }
});
$("idea-who").addEventListener("change", () => (picked = true));
$("mic-btn").addEventListener("click", () => (rec ? stopListening() : listen()));
ideaSheet.addEventListener("close", stopListening);

$("idea-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = tidy(ideaText.value);
  if (!text) return;
  const who = pickedWho($("idea-who"));
  if (editing) {
    if (!safely(() => store.updateIdea(editing.id, { text, personId: who }))) return;
    toast("Saved.");
  } else {
    const added = safely(() => store.addIdea(text, who));
    if (!added) return;
    fresh = added.id;
    keepStorage();
    toast(who ? `Saved for ${person(who).name}.` : "Saved under Not sure yet.");
  }
  ideaSheet.close();
  render();
});

$("idea-delete").addEventListener("click", () => {
  const removed = safely(() => store.removeIdea(editing.id));
  ideaSheet.close();
  render();
  if (removed) toast("Deleted.", () => { safely(() => store.restoreIdea(removed)); render(); });
});

// ---------- person sheet ----------

const personSheet = $("person-sheet");
let editingPerson = null;

function openPersonSheet(p = null) {
  editingPerson = p;
  $("person-title").textContent = p ? `Edit ${p.name}` : "Add a person";
  $("person-name").value = p ? p.name : "";
  for (const r of personSheet.querySelectorAll('input[name="kind"]')) r.checked = p ? r.value === p.kind : false;
  const remove = $("person-remove");
  remove.hidden = !p;
  remove.textContent = p ? `Remove ${p.name}` : "";
  $("person-confirm").hidden = true;
  $("person-actions").hidden = false;
  $("person-top").hidden = false;
  syncPersonForm();
  personSheet.showModal();
  $("person-name").focus();
}

function syncPersonForm() {
  $("person-save").disabled = !tidy($("person-name").value);
}

$("person-name").addEventListener("input", syncPersonForm);

$("person-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = tidy($("person-name").value);
  if (!name) return;
  const kind = personSheet.querySelector('input[name="kind"]:checked')?.value ?? "family";
  if (editingPerson) {
    if (!safely(() => store.updatePerson(editingPerson.id, { name, kind }))) return;
  } else {
    if (!safely(() => store.addPerson(name, kind))) return;
    keepStorage();
    toast(`Added ${name}.`);
  }
  personSheet.close();
  render();
});

$("person-remove").addEventListener("click", () => {
  $("person-confirm-text").textContent = `Remove ${editingPerson.name}? Their ideas stay, under Not sure yet.`;
  $("person-confirm").hidden = false;
  $("person-actions").hidden = true;
  $("person-top").hidden = true;
});
$("person-keep").addEventListener("click", () => {
  $("person-confirm").hidden = true;
  $("person-actions").hidden = false;
  $("person-top").hidden = false;
});
$("person-remove-yes").addEventListener("click", () => {
  const name = editingPerson.name;
  safely(() => store.removePerson(editingPerson.id));
  filter = "all";
  personSheet.close();
  render();
  toast(`Removed ${name}.`);
});

// ---------- more sheet ----------

const moreSheet = $("more-sheet");
$("more-btn").addEventListener("click", () => moreSheet.showModal());

$("share-btn").addEventListener("click", async () => {
  const text = store.exportText();
  if (navigator.share) {
    try {
      await navigator.share({ title: "Gift ideas", text });
    } catch (err) {
      if (err?.name !== "AbortError") toast("Couldn't open sharing on this phone.");
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied. Paste it into Notes or a text.");
  } catch {
    toast("Couldn't copy on this browser.");
  }
});

$("backup-btn").addEventListener("click", async () => {
  const day = new Date().toISOString().slice(0, 10);
  const file = new File([store.exportJSON()], `gift-closet-backup-${day}.json`, { type: "application/json" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Gift Closet backup" });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(file);
  h("a", { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});

$("restore-btn").addEventListener("click", () => $("restore-file").click());
$("restore-file").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  if (!confirm("Replace the list on this phone with this backup?")) return;
  try {
    store.importJSON(await file.text());
    filter = "all";
    moreSheet.close();
    render();
    toast("Backup loaded.");
  } catch (err) {
    toast(err?.message || "That file isn't a Gift Closet backup.");
  }
});

// ---------- wiring ----------

// Keep sheets above the iPhone keyboard.
const viewport = window.visualViewport;
if (viewport) {
  const lift = () => {
    const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    document.documentElement.style.setProperty("--kb", `${Math.round(covered)}px`);
  };
  viewport.addEventListener("resize", lift);
  viewport.addEventListener("scroll", lift);
}

$("talk-btn").addEventListener("click", () => openIdeaSheet());
document.querySelector('[data-action="add-person"]').addEventListener("click", () => openPersonSheet());

for (const btn of document.querySelectorAll("[data-close]")) {
  btn.addEventListener("click", () => btn.closest("dialog").close());
}
// Words you've said or typed but not saved; a stray tap outside the sheet mustn't lose them.
const unsaved = {
  "idea-sheet": () => tidy(ideaText.value) !== (editing ? editing.text : ""),
  "person-sheet": () => tidy($("person-name").value) !== (editingPerson ? editingPerson.name : ""),
};
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog && !unsaved[dialog.id]?.()) dialog.close(); // tap outside the sheet
  });
}

window.addEventListener("storage", (e) => {
  if (e.key === null || e.key === "giftcloset:v1") location.reload();
});

render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
