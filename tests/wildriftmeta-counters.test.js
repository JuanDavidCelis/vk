import test from 'node:test';
import assert from 'node:assert/strict';
import { extractCounterDirectory, extractCounterNames, extractPageMeta, ROSTER_NAME_BY_SLUG } from '../lib/wildriftmeta-counters.js';

test('cuenta fichas reales del índice sin confundir el total global del roster', () => {
  const html = `
    <a href="/es-419/champions/ahri/countered-by/">Ahri 5 amenazas · 5 enfrentamientos favorables</a>
    <a href="/es-419/champions/bard/countered-by/">BARDO 4 amenazas · 4 enfrentamientos favorables</a>
    <footer>Todos campeones 143</footer>`;
  const parsed = extractCounterDirectory(html);
  assert.equal(parsed.count, 2);
  assert.equal(parsed.champions.length, 2);
  assert.equal(parsed.siteRosterCount, 143);
  assert.equal(parsed.champions[0].counteredByExpected, 5);
  assert.equal(parsed.champions[1].countersExpected, 4);
});

test('extrae los dos sentidos de matchup y acepta cero cuando el índice lo declara', () => {
  const html = `
    <a href="/es-419/champions/fizz/">Fizz</a>
    <a href="/es-419/champions/zed/">Zed</a>
    <a href="/es-419/champions/ahri/">Ahri</a>`;
  const known = new Set(ROSTER_NAME_BY_SLUG.keys());
  const result = extractCounterNames(html, 'ahri', known, 2);
  assert.deepEqual(result.map(item => item.name), ['Fizz', 'Zed']);
  assert.deepEqual(extractCounterNames('<p>No direct counters listed</p>', 'ahri', known, 0), []);
});

test('extrae parche y snapshot por ficha', () => {
  const meta = extractPageMeta('<main>Parche 7.3g · Actualizado 2026-12-02 · Counter Matchups</main>');
  assert.equal(meta.patch, '7.3g');
  assert.equal(meta.snapshotDate, '2026-12-02');
});


test('el parser lee links reales del HTML localizado y limita el conteo al matchup', () => {
  const html = `
    <nav><a href="/es-419/champions/ahri/builds/">Builds</a></nav>
    <section>
      <a href="/es-419/champions/fizz/">Fizz Calle central#1</a>
      <a href="/es-419/champions/zed/">Zed Calle central#2</a>
      <a href="/es-419/champions/yasuo/">Yasuo Calle central#3</a>
    </section>
    <footer><a href="/es-419/champions/ahri/">Ahri</a><a href="/es-419/champions/zoe/">Zoe</a></footer>`;
  const known = new Set(ROSTER_NAME_BY_SLUG.keys());
  const result = extractCounterNames(html, 'ahri', known, 3);
  assert.deepEqual(result.map(item => item.name), ['Fizz', 'Zed', 'Yasuo']);
});

test('un cero declarado por el índice no se contamina con links del pie', () => {
  const html = '<section><p>Sin enfrentamientos publicados</p></section><footer><a href="/es-419/champions/ahri/">Ahri</a></footer>';
  const known = new Set(ROSTER_NAME_BY_SLUG.keys());
  assert.deepEqual(extractCounterNames(html, 'ahri', known, 0), []);
});
