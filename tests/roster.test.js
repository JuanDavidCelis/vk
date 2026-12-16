import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/css/voidkings.css', import.meta.url), 'utf8');

test('la portada enlaza al roster y presenta seis miembros oficiales', () => {
  assert.match(html, /href="#roster"[^>]*>Roster</);
  assert.match(html, /<section class="vk-roster-section" id="roster"/);
  assert.equal((html.match(/class="vk-player-card"/g) ?? []).length, 6);
  for (const name of ['VK GUTSI', 'VK KYRO', 'VK MAMBY', 'VK KITTY', 'VK DK', 'VK NOVATO']) {
    assert.ok(html.includes(name), `Falta el perfil de ${name}`);
  }
});

test('el roster conserva las posiciones y responsabilidades comunicadas', () => {
  assert.match(html, /<span class="vk-player-role">TOP<\/span>[\s\S]*?VK GUTSI/);
  assert.match(html, /<span class="vk-player-role">JG<\/span>[\s\S]*?VK KYRO[\s\S]*?Shot caller principal/);
  assert.match(html, /<span class="vk-player-role">MID<\/span>[\s\S]*?VK MAMBY[\s\S]*?Shot caller secundario/);
  assert.match(html, /<span class="vk-player-role">MID<\/span>[\s\S]*?VK KITTY/);
  assert.match(html, /<span class="vk-player-role">ADC<\/span>[\s\S]*?VK DK[\s\S]*?Coach/);
  assert.match(html, /<span class="vk-player-role">SUPP<\/span>[\s\S]*?VK NOVATO[\s\S]*?Shot caller de apoyo/);
});

test('cada miembro tiene un espacio individual para su fotografía', () => {
  for (const slot of ['vk-gutsi', 'vk-kyro', 'vk-mamby', 'vk-kitty', 'vk-dk', 'vk-novato']) {
    assert.ok(html.includes(`data-photo-slot="${slot}"`), `Falta el espacio fotográfico ${slot}`);
  }
  assert.match(css, /\.vk-player-photo\{[^}]*height:clamp\(250px,28vw,340px\)/);
  assert.match(css, /\.vk-player-photo-img\{[^}]*object-fit:cover/);
  assert.match(css, /\.vk-player-card\{[^}]*min-width:0/);
});
