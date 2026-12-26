import { test } from "node:test";
import assert from "node:assert/strict";
import { findPerson, findPrice, tidy } from "../../public/parse.js";

const emma = { id: "p1", name: "Emma", kind: "kid" };
const jack = { id: "p2", name: "Jack", kind: "kid" };
const sara = { id: "p3", name: "Sara", kind: "wife" };
const al = { id: "p4", name: "Al", kind: "friend" };
const maryAnn = { id: "p5", name: "Mary Ann", kind: "family" };

test("files an idea to the person it names", () => {
  assert.equal(findPerson("Emma wants the Lego treehouse", [jack, emma]), "p1");
});

test("matches lower-case and possessive names", () => {
  assert.equal(findPerson("get emma's bike fixed up", [emma]), "p1");
  assert.equal(findPerson("Emma’s new cleats", [emma]), "p1");
});

test("does not match a name inside another word", () => {
  assert.equal(findPerson("also a scarf", [al]), null);
  assert.equal(findPerson("Jackson's mom said", [jack]), null);
});

test("the word wife finds the person marked Wife", () => {
  assert.equal(findPerson("for my wife, a robe", [emma, sara]), "p3");
  assert.equal(findPerson("Wife wants a new robe", [sara]), "p3");
});

test("wife is ignored when nobody is marked Wife", () => {
  assert.equal(findPerson("my wife wants a robe", [emma]), null);
});

test("the first person mentioned wins", () => {
  assert.equal(findPerson("Jack and Emma both want a trampoline", [emma, jack]), "p2");
});

test("two-word names match", () => {
  assert.equal(findPerson("aunt mary ann likes candles", [maryAnn]), "p5");
});

test("no people, no match", () => {
  assert.equal(findPerson("a robe", []), null);
});

test("names with regex characters don't break matching", () => {
  assert.equal(findPerson("J.R. wants a drone", [{ id: "x", name: "J.R.", kind: "friend" }]), "x");
});

test("reads prices said out loud or typed", () => {
  assert.equal(findPrice("about 60 bucks"), "$60");
  assert.equal(findPrice("$59.99 at Target"), "$59.99");
  assert.equal(findPrice("it was 120 dollars"), "$120");
  assert.equal(findPrice("$1,200 TV"), "$1,200");
});

test("plain numbers are not prices", () => {
  assert.equal(findPrice("size 6 shoes"), null);
  assert.equal(findPrice("Lego set 42100"), null);
});

test("tidies spacing and capitalises the first letter", () => {
  assert.equal(tidy("  lego   set "), "Lego set");
  assert.equal(tidy(""), "");
  assert.equal(tidy("   "), "");
});
