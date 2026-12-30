import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(await readFile(path.join(root, "data/books.json"), "utf8"));
const required = ["slug", "title", "selarUrl", "cover", "priceDisplay", "cardBlurb", "whoItsFor", "body"];

let failed = false;

for (const book of catalog.books) {
  for (const key of required) {
    if (book[key] == null || book[key] === "") {
      console.error(`Missing ${key} on ${book.slug || book.title}`);
      failed = true;
    }
  }
  if (!String(book.selarUrl).startsWith("https://selar.com/")) {
    console.error(`Unexpected Selar URL on ${book.slug}`);
    failed = true;
  }
  const coverPath = path.join(root, book.cover.replace(/^\//, ""));
  try {
    await access(coverPath);
  } catch {
    console.error(`Missing cover file for ${book.slug}: ${book.cover}`);
    failed = true;
  }
  try {
    await access(path.join(root, "books", book.slug, "index.html"));
  } catch {
    console.error(`Missing built page for ${book.slug}. Run npm run build.`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log(`Checked ${catalog.books.length} books.`);
