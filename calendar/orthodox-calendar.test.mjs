import test from "node:test";
import assert from "node:assert/strict";
import {
  addDays,
  getMovableCycle,
  getMovableEventsForDate,
  getOrthodoxEaster,
  toIsoDate
} from "./orthodox-calendar.mjs";

test("Orthodox Easter known dates", () => {
  const expected = new Map([
    [2024, "2024-05-05"],
    [2025, "2025-04-20"],
    [2026, "2026-04-12"],
    [2027, "2027-05-02"],
    [2028, "2028-04-16"],
    [2029, "2029-04-08"],
    [2030, "2030-04-28"]
  ]);
  for (const [year, date] of expected) {
    assert.equal(toIsoDate(getOrthodoxEaster(year)), date, String(year));
  }
});

test("movable cycle is calculated from Pascha", () => {
  const cycle = getMovableCycle(2026);
  assert.equal(cycle.pascha, "2026-04-12");
  assert.equal(cycle.triodion_starts, "2026-02-01");
  assert.equal(cycle.great_lent_starts, "2026-02-23");
  assert.equal(cycle.pentecostarion_ends, "2026-06-07");
  assert.equal(cycle.events.find((item) => item.id === "pentecost").date, "2026-05-31");
});

test("date lookup returns movable events only for exact date", () => {
  assert.deepEqual(
    getMovableEventsForDate("2026-04-12").map((item) => item.id),
    ["pascha"]
  );
  assert.deepEqual(getMovableEventsForDate("2026-04-13"), []);
});

test("date arithmetic uses UTC and crosses month/year boundaries", () => {
  assert.equal(toIsoDate(addDays(new Date("2026-12-31T00:00:00Z"), 1)), "2027-01-01");
});

test("unsupported years are rejected", () => {
  assert.throws(() => getOrthodoxEaster(1200), RangeError);
});
