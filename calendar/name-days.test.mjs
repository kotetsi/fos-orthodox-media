import test from "node:test";
import assert from "node:assert/strict";
import { findNameDay, getNamesForDate, normalizeGreekName } from "./name-days.mjs";

test("Greek name normalization handles final sigma and case", () => {
  assert.equal(normalizeGreekName("ΓΕΏΡΓΙΟΣ "), "γεώργιοσ");
});

test("findNameDay matches canonical names, not invented derivatives", () => {
  assert.equal(findNameDay("Γεώργιος")?.id, "georgios");
  assert.equal(findNameDay("ΜΑΡΚΕΛΛΑ")?.id, "markella");
  assert.equal(findNameDay("Γιωργάκης"), null);
});

test("getNamesForDate returns only source-checked fixed observances", () => {
  assert.deepEqual(getNamesForDate("04-23").map((item) => item.name), ["Γεώργιος"]);
  assert.deepEqual(getNamesForDate("07-22").map((item) => item.name), ["Μαρκέλλα"]);
  assert.deepEqual(getNamesForDate("12-06").map((item) => item.name), ["Νικόλαος"]);
});

test("invalid month-day input is rejected", () => {
  assert.throws(() => getNamesForDate("2026-04-23"), TypeError);
});
