import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const html = readFileSync(new URL('../public/tryouts.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../public/js/tryouts.js', import.meta.url), 'utf8');
const api = readFileSync(new URL('../api/index.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/css/competitive.css', import.meta.url), 'utf8');
test('tryouts tiene una página y navegación propias', () => {
  assert.match(html, /RECLUTAMIENTO COMPETITIVO/);
  assert.match(html, /id="tryout-form"/);
  assert.match(html, /js\/tryouts\.js/);
});
test('el formulario recopila los datos necesarios para evaluar al jugador', () => {
  for (const field of ['playerName','riotId','discord','role','rank','peakRank','champions','availability','experience']) assert.match(html, new RegExp(`name="${field}"`));
  assert.match(html, /name="consent" required/);
  assert.match(html, /name="website"/);
});
test('el formulario realiza un POST y comunica estados de envío', () => {
  assert.match(script, /fetch\('\/api\/tryouts'/);
  assert.match(script, /POST/);
  assert.match(html, /POSTULACIÓN ENVIADA/);
  assert.match(html, /aria-live="polite"/);
});
test('el backend entrega las postulaciones al webhook privado de Discord', () => {
  assert.match(api, /DISCORD_TRYOUT_WEBHOOK_URL/);
  assert.match(api, /Nueva postulación competitiva/);
  assert.match(api, /pathname === '\/api\/tryouts'/);
});
test('tryouts tiene diseño responsive', () => {
  assert.match(css, /\.tryout-layout/);
  assert.match(css, /@media\(max-width:640px\)/);
  assert.ok(existsSync(new URL('../public/js/tryouts.js', import.meta.url)));
});
