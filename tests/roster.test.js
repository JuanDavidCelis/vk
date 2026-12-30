import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const html = readFileSync(new URL('../public/roster.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/css/voidkings.css', import.meta.url), 'utf8');
const loader = readFileSync(new URL('../public/js/roster.js', import.meta.url), 'utf8');

const expectedPlayers = [
  ['vk-gutsi', 'VK GUTSI', 'TOP', 'TANQUES IMPARABLES'],
  ['vk-kyro', 'VK KYRO', 'JG', 'EL RITMO DE LA JUNGLA'],
  ['vk-mamby', 'VK MAMBY', 'MID', 'LA VOZ QUE CONECTA EL MAPA'],
  ['vk-kitty', 'VK KITTY', 'MID', 'OTRA CARTA PARA EL CARRIL CENTRAL'],
  ['vk-dk', 'VK DK', 'ADC', 'PRECISIÓN EN CARRIL. VISIÓN EN DRAFT.'],
  ['vk-novato', 'VK NOVATO', 'SUPP', 'EL ENLACE DE LA COMPOSICIÓN'],
];

test('la portada enlaza al roster y presenta los seis miembros oficiales', () => {
  assert.match(html, /href="\/roster"[^>]*>Roster</);
  assert.match(html, /<section class="vk-roster-section" id="roster"/);
  assert.equal((html.match(/class="vk-player-card"/g) ?? []).length, 6);
  for (const [, name] of expectedPlayers) assert.ok(html.includes(name), `Falta ${name}`);
});

test('cada jugador muestra carril, leyenda y espacio individual de foto', () => {
  for (const [slot, name, role, slogan] of expectedPlayers) {
    assert.ok(html.includes(`data-photo-slot="${slot}"`), `Falta el espacio de foto ${slot}`);
    assert.ok(html.includes(`data-photo-base="/media/roster/${slot}"`), `Falta la ruta de foto ${slot}`);
    assert.ok(html.includes(name), `Falta ${name}`);
    assert.ok(html.includes(`>${role}<`), `Falta el rol ${role}`);
    assert.ok(html.includes(slogan), `Falta la leyenda ${slogan}`);
  }
});

test('las fotos admiten WebP, JPG, JPEG y PNG mediante precarga independiente', () => {
  for (const extension of ['webp', 'jpg', 'jpeg', 'png']) assert.ok(loader.includes(`'${extension}'`));
  assert.match(loader, /new Image\(\)/);
  assert.match(loader, /image\.loading = 'eager'/);
  assert.match(loader, /new URL\(`\$\{base\}\.\$\{extension\}`/);
  assert.match(html, /src="\.\/js\/roster\.js\?v=2" defer/);
  assert.ok(existsSync(new URL('../public/media/roster/.gitkeep', import.meta.url)));
});

test('el roster es una cuadrícula de tres columnas en escritorio y deslizable en móvil', () => {
  assert.match(css, /\.vk-roster-grid\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /\.vk-roster-grid\{display:flex;gap:13px;overflow-x:auto/);
  assert.match(css, /scroll-snap-type:x mandatory/);
  assert.match(css, /\.vk-player-photo-img\{[^}]*object-fit:cover/);
  assert.match(css, /\.vk-player-photo-img\[hidden\]\{display:none!important\}/);
});

test('la portada no expone instrucciones internas para cargar las fotografías', () => {
  assert.doesNotMatch(html, /Las fotografías se cargan automáticamente desde/);
  assert.doesNotMatch(html, /Puedes usar WebP, JPG, JPEG o PNG/);
});

test('las rutas de fotografías son absolutas desde la raíz pública', () => {
  for (const [slot] of expectedPlayers) assert.ok(html.includes(`data-photo-base="/media/roster/${slot}"`));
});
