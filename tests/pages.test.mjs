import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
for (const page of ['index.html', 'company/index.html', 'association/index.html', 'service/index.html']) {
  const html = readFileSync(new URL(page, root), 'utf8');
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];

  test(`${page}: Arabic, right to left, one main title`, () => {
    assert.match(html, /<html lang="ar" dir="rtl">/);
    assert.equal(html.match(/<h1\b/g).length, 1);
    assert.match(html, /name="viewport"/);
    assert.match(html, /name="description" content="[^"]+"/);
  });

  test(`${page}: no physical left or right, no letter spacing`, () => {
    assert.doesNotMatch(css, /(?:margin|padding|border)-(?:left|right)\b|[;{\s](?:left|right)\s*:|text-align\s*:\s*(?:left|right)|letter-spacing/);
  });

  test(`${page}: links and ids agree`, () => {
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, href] of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
      if (href.startsWith('#')) assert.ok(ids.includes(href.slice(1)), href);
      else if (!/^(https?|mailto):/.test(href)) assert.ok(existsSync(new URL(`${href}index.html`, new URL(page, root))), href);
    }
  });

  test(`${page}: drawings are described or hidden`, () => {
    for (const [tag] of html.matchAll(/<svg\b[^>]*>/g)) assert.match(tag, /aria-hidden="true"|aria-label="[^"]+"/);
  });
}
