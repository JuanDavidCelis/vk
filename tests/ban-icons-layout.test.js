import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../public/css/draft-pages.css', import.meta.url), 'utf8');
const tournament = readFileSync(new URL('../public/tournament.html', import.meta.url), 'utf8');
const ranked = readFileSync(new URL('../public/ranked.html', import.meta.url), 'utf8');

test('nested tournament phase slots establish their own containing block', () => {
  assert.match(css, /\.draft-phase-group \.ph\s*\{[^}]*position:\s*relative\s*!important/s);
  assert.match(css, /\.draft-phase-group \.ph\s*\{[^}]*overflow:\s*hidden\s*!important/s);
  assert.match(css, /\.draft-phase-group \.ph > \.champion-icon\s*\{[^}]*inset:\s*0\s*!important/s);
});

test('phase portraits are clipped to the fixed phase slot dimensions', () => {
  assert.match(css, /\.draft-phase-group \.ph > \.champion-icon > img\s*\{[^}]*width:\s*100%\s*!important/s);
  assert.match(css, /\.draft-phase-group \.ph > \.champion-icon > img\s*\{[^}]*height:\s*100%\s*!important/s);
  assert.match(css, /\.draft-phase-group \.ph > \.champion-icon > img\s*\{[^}]*object-fit:\s*cover\s*!important/s);
});

test('ranked ban slots and their portraits have fixed desktop and mobile bounds', () => {
  assert.match(css, /\.bans-row \.ban-slot\s*\{[^}]*position:\s*relative\s*!important/s);
  assert.match(css, /\.bans-row \.ban-slot\s*\{[^}]*overflow:\s*hidden\s*!important/s);
  assert.match(css, /\.bans-row \.ban-slot > \.champion-icon > img\s*\{[^}]*object-fit:\s*cover\s*!important/s);
  assert.match(css, /@media\s*\(max-width:\s*650px\)[\s\S]*?\.bans-row \.ban-slot\s*\{[^}]*width:\s*26px/s);
});

test('tournament and ranked pages bust the cached draft stylesheet after this fix', () => {
  for (const html of [tournament, ranked]) {
    assert.match(html, /css\/draft-pages\.css\?v=20261219-ban-containment-1/);
  }
});
