// Refreshes src/data/last-book.json from a saved Storygraph "books read" page.
//
// Storygraph has no public API and the page needs a login, so:
//   1. Log in and open https://app.thestorygraph.com/books-read/stevensawtelle
//   2. Save the page (or `copy as cURL` + `-o page.html`) somewhere outside this repo
//   3. npm run update-book -- /path/to/page.html
//
// Only the title and link of the most recent book are kept; the saved page
// contains session tokens and should not be committed.
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run update-book -- <saved-storygraph-page.html>');
  process.exit(1);
}

const html = readFileSync(file, 'utf8');
const match = html.match(
  /<h3 class="font-bold text-xl"><span[^>]*><\/span><a href="(\/books\/[^"]+)">([^<]+)<\/a>/,
);
if (!match) {
  console.error('Could not find a book in that page. Has the Storygraph markup changed?');
  process.exit(1);
}

const book = { title: match[2].trim(), url: `https://app.thestorygraph.com${match[1]}` };
writeFileSync(new URL('../src/data/last-book.json', import.meta.url), JSON.stringify(book, null, 2) + '\n');
console.log(`Last book: ${book.title}`);
