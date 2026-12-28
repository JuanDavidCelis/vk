import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/css/voidkings.css', import.meta.url), 'utf8');
const script = readFileSync(new URL('../public/js/tryouts.js', import.meta.url), 'utf8');

test('la portada incluye un acceso visible a tryouts y una sección de reclutamiento', () => {
  assert.match(html, /href="#tryouts"[^>]*>Tryouts</);
  assert.match(html, /id="tryouts"/);
  assert.match(html, /id="tryout-form"/);
  assert.match(html, /js\/tryouts\.js/);
});

test('el formulario recopila identificadores, rol, rango, pool y disponibilidad', () => {
  for (const field of ['playerName', 'riotId', 'discord', 'role', 'rank', 'peakRank', 'champions', 'availability', 'experience']) {
    assert.match(html, new RegExp(`name="${field}"`), `Falta el campo ${field}`);
  }
  assert.match(html, /name="consent" required/);
});

test('la postulación se prepara para compartir por Discord sin afirmar que se almacena', () => {
  assert.match(script, /navigator\.clipboard\.writeText/);
  assert.match(script, /SOLICITUD DE TRYOUT/);
  assert.match(html, /No almacenamos tus datos en esta página/);
  assert.match(html, /https:\/\/discord\.gg\/eGy8CNZhm/);
});

test('tryouts cuenta con diseño responsive y estados accesibles', () => {
  assert.match(css, /\.vk-tryouts-section/);
  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(html, /aria-live="polite"/);
  assert.ok(existsSync(new URL('../public/js/tryouts.js', import.meta.url)));
});
