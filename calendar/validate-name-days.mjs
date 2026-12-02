import { readFile } from "node:fs/promises";

const data = JSON.parse(await readFile("calendar/name-days.json", "utf8"));
const sources = JSON.parse(await readFile("content/data/sources.json", "utf8"));
if (data.schema_version !== 1 || !Array.isArray(data.items)) throw new Error("Invalid name-day catalogue");
if (!Array.isArray(sources.items)) throw new Error("Invalid sources catalogue");

const sourceIds = new Set(sources.items.map((item) => item.id));
const ids = new Set();
const slugs = new Set();
const validDate = (value) => {
  if (!/^\d{2}-\d{2}$/.test(value)) return false;
  const [month, day] = value.split("-").map(Number);
  const max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return Boolean(max) && day >= 1 && day <= max;
};

for (const item of data.items) {
  if (!item.id || !item.slug || !item.name) throw new Error("Every name needs id, slug and name");
  if (ids.has(item.id)) throw new Error("Duplicate name ID: " + item.id);
  if (slugs.has(item.slug)) throw new Error("Duplicate name slug: " + item.slug);
  ids.add(item.id);
  slugs.add(item.slug);
  if (!Array.isArray(item.name_variants) || !Array.isArray(item.observances) || !item.observances.length) {
    throw new Error("Invalid variants or observances for " + item.id);
  }
  if (!["source_checked", "needs_review", "archived"].includes(item.status)) {
    throw new Error("Invalid status for " + item.id);
  }
  for (const observance of item.observances) {
    if (!validDate(observance.date)) throw new Error("Invalid MM-DD date for " + item.id + ": " + observance.date);
    if (!observance.saint_or_feast || !["fixed", "movable"].includes(observance.calendar_type)) {
      throw new Error("Invalid observance for " + item.id);
    }
    if (!Array.isArray(observance.source_ids) || !observance.source_ids.length) {
      throw new Error("Observance has no source: " + item.id);
    }
    for (const sourceId of observance.source_ids) {
      if (!sourceIds.has(sourceId)) throw new Error("Unknown source " + sourceId + " for " + item.id);
    }
    if (item.status === "source_checked" && observance.source_ids.length < 2) {
      throw new Error("Source-checked observance needs name-calendar and daily-calendar references: " + item.id);
    }
  }
}
console.log("Name-day validation passed: " + data.items.length + " names, " + sources.items.length + " registered sources.");
