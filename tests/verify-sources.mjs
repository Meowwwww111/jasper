// Run with Node 22.12+ after changing a portfolio page or a chatbot answer.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { knowledge } from '../chat/knowledge.js';

const root = new URL('../', import.meta.url);
const ids = new Set();
const sources = new Set();

for (const item of knowledge) {
  const { id, title, href, keywords, questions, answer, quote } = item;
  assert.match(id, /^[a-z][a-z0-9-]*$/);
  assert(!ids.has(id), 'Duplicate id: ' + id);
  ids.add(id);
  assert(questions.length >= 2 && questions.length <= 4, id);
  for (const field of [title, keywords, answer, quote, ...questions]) {
    assert(typeof field === 'string' && field.trim(), id + ' contains a blank field');
  }

  // Only the public case studies, gallery and named homepage sections are indexed.
  assert.match(href, /^(?:projects\/[a-z0-9-]+\.html|#[a-z-]+)$/);
  const onHome = href.startsWith('#');
  const page = readFileSync(new URL(onHome ? 'index.html' : href, root), 'utf8');
  const region = onHome
    ? page.match(new RegExp('<section\\b[^>]*\\bid="' + href.slice(1) + '"[^>]*>([\\s\\S]*?)</section>'))
    : page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  assert(region, id + ' points to a missing region: ' + href);
  const text = region[1].replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  assert(text.includes(quote), id + ' quote no longer matches ' + href);
  sources.add(href);
}

for (const file of readdirSync(new URL('projects/', root))) {
  if (file.endsWith('.html')) assert(sources.has('projects/' + file), 'Missing project: ' + file);
}
console.log('Verified ' + ids.size + ' quotes across ' + sources.size + ' portfolio sources.');
