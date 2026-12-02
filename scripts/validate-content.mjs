import { readFile } from "node:fs/promises";
const articles = JSON.parse(await readFile("content/data/articles.json", "utf8"));
const sources = JSON.parse(await readFile("content/data/sources.json", "utf8"));
const schema = JSON.parse(await readFile("content/schema/article.schema.json", "utf8"));
if (articles.schema_version !== 1 || !Array.isArray(articles.items)) throw new Error("Invalid articles catalogue shape");
if (sources.schema_version !== 1 || !Array.isArray(sources.items)) throw new Error("Invalid sources catalogue shape");
const sourceIds = new Set(sources.items.map((source) => source.id));
const ids = new Set(); const slugs = new Set();
const allowedSections = new Set(["saints","prayers","faith","tradition","calendar","videos"]);
const allowedStatuses = new Set(["idea","research","draft","review","approved","published","archived"]);
for (const article of articles.items) {
  if (!article.id || !article.slug || !article.title) throw new Error("Every article needs id, slug and title");
  if (ids.has(article.id)) throw new Error("Duplicate article id: " + article.id);
  if (slugs.has(article.slug)) throw new Error("Duplicate article slug: " + article.slug);
  ids.add(article.id); slugs.add(article.slug);
  if (!allowedSections.has(article.section)) throw new Error("Unknown section for " + article.id);
  if (!allowedStatuses.has(article.status)) throw new Error("Unknown status for " + article.id);
  if (!Array.isArray(article.source_ids)) throw new Error("source_ids must be an array: " + article.id);
  if (article.status === "published") {
    if (!article.source_ids.length) throw new Error("Published article has no sources: " + article.id);
    for (const id of article.source_ids) if (!sourceIds.has(id)) throw new Error("Missing source " + id + " for " + article.id);
    if (!article.reviewer || !article.published_at || (article.body_md || "").length < 100) throw new Error("Published article lacks review, date or body: " + article.id);
  }
}
console.log("Content validation passed: " + articles.items.length + " article records, " + sources.items.length + " sources.");
