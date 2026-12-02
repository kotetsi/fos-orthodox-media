import nameDayData from "./name-days.json" with { type: "json" };

export function normalizeGreekName(value) {
  return String(value ?? "")
    .normalize("NFC")
    .trim()
    .toLocaleLowerCase("el-GR")
    .replace(/[ς]/g, "σ");
}

export function findNameDay(name, data = nameDayData) {
  const target = normalizeGreekName(name);
  if (!target) return null;
  return data.items.find((item) =>
    [item.name, ...item.name_variants].some((candidate) => normalizeGreekName(candidate) === target)
  ) ?? null;
}

export function getNamesForDate(monthDay, data = nameDayData) {
  if (!/^\d{2}-\d{2}$/.test(monthDay)) throw new TypeError("monthDay must use MM-DD");
  return data.items.filter((item) =>
    item.status === "source_checked" &&
    item.observances.some((observance) => observance.date === monthDay && observance.calendar_type === "fixed")
  );
}
