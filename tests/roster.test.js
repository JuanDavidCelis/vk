import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const html = readFileSync(new URL('../public/roster.html', import.meta.url), 'utf8');
const home = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/css/competitive.css', import.meta.url), 'utf8');
const players = ['GUTSI','KYRO','MAMBY','KITTY','DK','NOVATO'];
test('la portada dirige al roster y presenta al equipo competitivo', () => {
  assert.match(home, /href="\/roster"/);
  assert.match(home, /ORGANIZACIÓN COMPETITIVA/);
  for (const name of players) assert.match(home, new RegExp(`VK ${name}`));
});
test('el roster presenta los seis perfiles con fotografía, posición y responsabilidades', () => {
  assert.equal((html.match(/class="roster-card"/g) || []).length, 6);
  for (const name of players) assert.match(html, new RegExp(`VK ${name}`));
  for (const field of ['ESPECIALIDAD','RESPONSABILIDAD','CÓMO JUGAMOS','BARÓN','JUNGLA','CENTRAL','DRAGÓN']) assert.ok(html.includes(field));
});
test('las seis fotografías individuales existen en la carpeta pública', () => {
  for (const slug of ['gutsi','kyro','mamby','kitty','dk','novato']) assert.ok(existsSync(new URL(`../public/media/roster/vk-${slug}.webp`, import.meta.url)));
});
test('el diseño competitivo es adaptable y contempla movimiento reducido', () => {
  assert.match(css, /\.roster-grid\{display:grid;grid-template-columns:repeat\(3,1fr\)/);
  assert.match(css, /@media\(max-width:640px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
test('el roster muestra los emblemas oficiales de Soberano y Retador', () => {
  assert.equal((html.match(/class="rank-badge"/g) || []).length, 6);
  assert.equal((html.match(/media\/ranks\/soberano\.webp/g) || []).length, 3);
  assert.equal((html.match(/media\/ranks\/retador\.webp/g) || []).length, 3);
  for (const rank of ['soberano', 'retador']) assert.ok(existsSync(new URL(`../public/media/ranks/${rank}.webp`, import.meta.url)));
});
test('las herramientas conservan un acceso secundario visible desde las páginas principales', () => {
  for (const page of [home, html]) {
    assert.match(page, /class="nav-tools"/);
    assert.match(page, /href="\/tournament"/);
    assert.match(page, /href="\/ranked"/);
  }
});
test('la tipografía de titulares tiene interlineado y espaciado corregidos', () => {
  assert.match(css, /\.hero h1,\.page-hero h1\{line-height:\.94;letter-spacing:0\}/);
  assert.match(css, /\.intro-grid h2,\.section-heading h2,\.roster-intro-row h2,\.tryout-aside h2\{line-height:1;letter-spacing:0\}/);
});
