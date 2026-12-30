import path from 'node:path';
import fs from 'node:fs/promises';

const VERCEL_ROOT = process.cwd();
const PUBLIC_DIR = path.join(VERCEL_ROOT, 'public');
const DATA_FILE = path.join(VERCEL_ROOT, 'data', 'wildriftmeta-builds.json');
const COUNTERS_FILE = path.join(VERCEL_ROOT, 'data', 'wildriftmeta-counters.json');
const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
const BASE = 'https://www.wildriftmeta.com/es-419';
const ROLE_LABELS = { baron: 'Baron', jungle: 'Jungle', mid: 'Mid', dragon: 'Dragon', support: 'Support' };
const ROLE_ALIASES = { top: 'baron', adc: 'dragon', bot: 'dragon', sup: 'support', jg: 'jungle' };
const mime = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

async function readStore() {
  try { return JSON.parse(await fs.readFile(DATA_FILE, 'utf8')); }
  catch { return { source: BASE, patch: null, syncedAt: null, champions: {} }; }
}

async function readCounterStore() {
  try { return JSON.parse(await fs.readFile(COUNTERS_FILE, 'utf8')); }
  catch { return { source: `${BASE}/counters/`, indexUrl: `${BASE}/counters/`, websitePatch: null, websiteUpdated: null, indexCount: 0, directoryCount: 0, localRosterCount: 0, complete: false, coverage: { profilesComplete: 0, profilesTarget: 0, mappedToLocalRoster: 0 }, champions: {}, errors: [] }; }
}

async function writeStore(store) {
  // Vercel Functions use a read-only deployment filesystem. Keep the bundled
  // cache readable there, but only persist refreshed data in local Node runs.
  if (IS_VERCEL) return false;
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(store, null, 2));
  await fs.rename(tmp, DATA_FILE);
  return true;
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'VoidKingsDraftLab/1.0 (local build data reader)', 'accept-language': 'en-US,en;q=0.9' },
    signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) throw new Error(`WildRiftMeta respondió HTTP ${response.status}: ${url}`);
  return response.text();
}

function decodeEntities(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&/g, '&').replace(/"/g, '"')
    .replace(/'|&apos;/g, "'").replace(/</g, '<').replace(/>/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function htmlToText(html) {
  return decodeEntities(html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<img\b[^>]*\balt=["']([^"']*)["'][^>]*>/gi, '\n$1\n')
    .replace(/<\/(?:h1|h2|h3|h4|p|li|section|article|div|tr|br|dt|dd)>/gi, '\n')
    .replace(/<h1\b[^>]*>/gi, '\n# ').replace(/<h2\b[^>]*>/gi, '\n## ')
    .replace(/<h3\b[^>]*>/gi, '\n### ').replace(/<h4\b[^>]*>/gi, '\n#### ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/[\t\f\v ]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n').trim();
}

function cleanLines(text) {
  return text.split('\n').map(x => x.trim()).filter(Boolean)
    .filter(x => !/^Image: /i.test(x) && !/^\d+\s*$/.test(x));
}

function between(text, start, end) {
  const a = text.toLowerCase().indexOf(start.toLowerCase());
  if (a < 0) return '';
  const from = a + start.length;
  const b = end ? text.toLowerCase().indexOf(end.toLowerCase(), from) : -1;
  return text.slice(from, b < 0 ? undefined : b).trim();
}

function uniqueNames(text, limit = 12) {
  const lines = cleanLines(text);
  const out = [];
  for (const line of lines) {
    const value = line.replace(/\s{2,}/g, ' ').replace(/^(?:Swap|Final|Starter)\s*/i, '').trim();
    if (!value || value.length > 100 || /^(items|loadout|runes|abilities|summoner spells|skill order|situational replacement option)$/i.test(value)) continue;
    if (/^(\+|\*|\(|cooldown|unique|passive|active|gain |dealing |when |after |while |upon |restore |teleport |deal |blocks |hitting |entering |the )/i.test(value)) continue;
    if (!out.includes(value)) out.push(value);
    if (out.length >= limit) break;
  }
  return out;
}

function parseChampion(html, slug, name, url) {
  const text = htmlToText(html);
  const patch = (text.match(/Patch\s+(\d+\.\d+[a-z]?)/i) || (text.match(/Parche\s+(\d+\.\d+[a-z]?)/i)) || [])[1] || null;
  const updated = (text.match(/(?:Updated|Refreshed|Snapshot)\s*[:·]?\s*(20\d\d-\d\d-\d\d)/i) || (text.match(/(?:Actualizado|Refrescado)\s*[:·]?\s*(20\d\d-\d\d-\d\d)/i)) || [])[1] || null;
  const headings = [...text.matchAll(/^##\s+(.+?)\s*$/gm)];
  const roles = {};
  const map = { baron: 'baron', jungle: 'jungle', mid: 'mid', dragon: 'dragon', support: 'support' };
  for (let i = 0; i < headings.length; i++) {
    const heading = headings[i][1].trim();
    const role = Object.keys(map).find(r => new RegExp(`^${r}\\s+build$`, 'i').test(heading) || new RegExp(`^${ROLE_LABELS[r]}\\s+build$`, 'i').test(heading) || new RegExp(`^(Top|Baron|Jungla|Mid|Central|Drag[oó]n|ADC|Support|Apoyo)\\s+build$`, 'i').test(heading));
    if (!role) continue;
    const start = headings[i].index + headings[i][0].length;
    const nextRoleHeading = headings.slice(i + 1).find(h => /^(Baron|Jungle|Mid|Dragon|Support|Top|Jungla|Central|Drag[oó]n|ADC|Support|Apoyo)\s+build$/i.test(h[1].trim()));
    const rankedSignal = text.indexOf('## Current ranked signal', start) >= 0 ? text.indexOf('## Current ranked signal', start) : text.indexOf('## Se', start);
    const end = nextRoleHeading?.index ?? (rankedSignal >= 0 ? rankedSignal : text.length);
    const section = text.slice(start, end);
    const starter = between(section, 'Starter', 'Final') || between(section, 'Inicial', 'Final') || between(section, 'Iniciales', 'Finales');
    const final = between(section, 'Final', 'Enchant') || between(section, 'Finales', 'Encantamiento') || between(section, 'Objetos finales', 'Encantamiento');
    const enchant = between(section, 'Enchant', 'Loadout') || between(section, 'Encantamiento', 'Equipamiento') || between(section, 'Encantamiento', 'Objetos');
    const loadout = between(section, 'Loadout', 'Abilities') || between(section, 'Equipamiento', 'Habilidades') || between(section, 'Objetos', 'Habilidades');
    const spells = between(loadout, 'Summoner Spells', 'Runes') || between(loadout, 'Hechizos de invocador', 'Runas') || between(loadout, 'Hechizos', 'Runas');
    const runes = between(loadout, 'Runes', 'Abilities') || between(loadout, 'Runas', 'Habilidades');
    const abilities = between(section, 'Skill order', null) || between(section, 'Orden de habilidades', null);
    roles[role] = {
      role: ROLE_LABELS[role],
      starter: uniqueNames(starter, 3),
      items: uniqueNames(final, 10),
      enchantments: uniqueNames(enchant, 5),
      spells: uniqueNames(spells, 4),
      runes: uniqueNames(runes, 10),
      skillOrder: uniqueNames(abilities, 5),
      raw: section.slice(0, 9000).trim()
    };
  }
  return { slug, name, url, patch, updated, roles };
}

function extractDirectory(html) {
  const matches = [...html.matchAll(/<a\b[^>]*href=["'](?:https?:\/\/www\.wildriftmeta\.com)?\/champions\/([^/"']+)\/builds\/?["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const found = new Map();
  for (const m of matches) {
    const slug = m[1];
    const name = decodeEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).replace(/\s+(?:All roles build|Build|→|Todas las builds|Builds).*$/i, '').trim();
    if (slug && !found.has(slug)) found.set(slug, { slug, name: name || slug.replace(/-/g, ' '), url: `${BASE}/champions/${slug}/builds/` });
  }
  return [...found.values()];
}

async function syncAll(onProgress = () => {}) {
  if (IS_VERCEL) throw new Error('La sincronización persistente debe ejecutarse fuera de Vercel. Actualiza el archivo data/wildriftmeta-builds.json durante el desarrollo y vuelve a desplegar.');
  const indexHtml = await fetchHtml(`${BASE}/builds/`);
  const champions = extractDirectory(indexHtml);
  if (!champions.length) throw new Error('No pude leer el directorio de campeones. La estructura de WildRiftMeta pudo cambiar.');
  const store = await readStore();
  const previous = store.champions || {};
  let done = 0, errors = [];
  for (let i = 0; i < champions.length; i += 3) {
    const batch = champions.slice(i, i + 3);
    const results = await Promise.all(batch.map(async champ => {
      try {
        const html = await fetchHtml(champ.url);
        return parseChampion(html, champ.slug, champ.name, champ.url);
      } catch (error) {
        errors.push({ champion: champ.name, error: error.message });
        return null;
      }
    }));
    for (const result of results) if (result && Object.keys(result.roles).length) previous[result.slug] = result;
    done += batch.length;
    onProgress({ done, total: champions.length, errors: errors.length, champion: batch.at(-1).name });
    await new Promise(resolve => setTimeout(resolve, 450));
  }
  const next = {
    source: BASE,
    directoryCount: champions.length,
    patch: (htmlToText(indexHtml).match(/Patch\s+(\d+\.\d+[a-z]?)/i) || (htmlToText(indexHtml).match(/Parche\s+(\d+\.\d+[a-z]?)/i)) || [])[1] || null,
    syncedAt: new Date().toISOString(),
    champions: previous,
    errors
  };
  await writeStore(next);
  return { total: champions.length, saved: Object.keys(previous).length, errors };
}

async function ensureChampion(slug) {
  const store = await readStore();
  if (store.champions?.[slug]) return store.champions[slug];
  const html = await fetchHtml(`${BASE}/champions/${slug}/builds/`);
  const record = parseChampion(html, slug, slug.replace(/-/g, ' '), `${BASE}/champions/${slug}/builds/`);
  store.champions ||= {}; store.champions[slug] = record; store.syncedAt = new Date().toISOString();
  await writeStore(store);
  return record;
}

export async function GET(req) {
  const url = new URL(req.url, `https://${req.headers.get('host') || 'localhost'}`);
  const pathname = url.pathname;
  try {
    if (pathname === '/api/status') {
      const [db, counters] = await Promise.all([readStore(), readCounterStore()]);
      return Response.json({ syncedAt: db.syncedAt, patch: db.patch, champions: Object.keys(db.champions || {}).length, directoryCount: db.directoryCount || null, errors: db.errors?.length || 0, counters: { syncedAt: counters.syncedAt || null, patch: counters.websitePatch || null, updated: counters.websiteUpdated || null, profiles: counters.coverage?.profilesComplete || 0, target: counters.coverage?.profilesTarget || counters.directoryCount || 0, complete: !!counters.complete, errors: counters.errors?.length || 0 } });
    }
    if (pathname === '/api/counters') return Response.json(await readCounterStore());
    if (pathname === '/api/counters/status') {
      const counters = await readCounterStore();
      return Response.json({ source: counters.indexUrl || counters.source, websitePatch: counters.websitePatch || null, websiteUpdated: counters.websiteUpdated || null, indexCount: counters.indexCount || 0, directoryCount: counters.directoryCount || 0, localRosterCount: counters.localRosterCount || 0, complete: !!counters.complete, syncedAt: counters.syncedAt || null, coverage: counters.coverage || null, errors: counters.errors?.length || 0 });
    }
    if (pathname === '/api/build') {
      const champion = (url.searchParams.get('champion') || '').trim().toLowerCase();
      let role = (url.searchParams.get('role') || '').trim().toLowerCase();
      role = ROLE_ALIASES[role] || role;
      if (!/^[a-z0-9-]{2,50}$/.test(champion) || !Object.hasOwn(ROLE_LABELS, role)) return Response.json({ error: 'Campeón o posición no válida.' }, { status: 400 });
      const record = await ensureChampion(champion);
      const build = record.roles?.[role];
      if (!build) return Response.json({ error: `WildRiftMeta no publicó una build para ${record.name} en ${ROLE_LABELS[role]}.`, champion: record.name, sourceUrl: record.url, availableRoles: Object.keys(record.roles || {}) }, { status: 404 });
      return Response.json({ champion: record.name, slug: record.slug, patch: record.patch, updated: record.updated, syncedAt: (await readStore()).syncedAt, sourceUrl: record.url, build });
    }
    if (pathname === '/api/sync') return Response.json({ error: 'Usa POST para iniciar la sincronización.' }, { status: 405 });
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    const full = path.resolve(PUBLIC_DIR, file);
    if (!full.startsWith(PUBLIC_DIR + path.sep)) return Response.json({ error: 'Ruta no permitida.' }, { status: 403 });
    const body = await fs.readFile(full);
    return new Response(body, { headers: { 'content-type': mime[path.extname(full)] || 'application/octet-stream' } });
  } catch (error) {
    return Response.json({ error: error.message || 'Error interno.' }, { status: 500 });
  }
}

export async function POST(req) {
  const url = new URL(req.url, `https://${req.headers.get('host') || 'localhost'}`);
  const pathname = url.pathname;
  try {
    if (pathname === '/api/tryouts') {
      const webhook = process.env.DISCORD_TRYOUT_WEBHOOK_URL;
      if (!webhook || !/^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\//i.test(webhook)) {
        return Response.json({ error: 'El canal de postulaciones aún no está configurado. Inténtalo más tarde.' }, { status: 503 });
      }
      const data = await req.json();
      if (data.website) return Response.json({ ok: true });
      const fields = [
        ['Nombre / alias', data.playerName, 40], ['Riot ID', data.riotId, 50],
        ['Discord', data.discord, 50], ['Posición', data.role, 50],
        ['Rango actual', data.rank, 30], ['Mejor rango', data.peakRank, 40],
        ['Campeones principales', data.champions, 160], ['Disponibilidad', data.availability, 120],
        ['Experiencia y motivación', data.experience, 700]
      ];
      const clean = value => typeof value === 'string' ? value.trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 700) : '';
      const required = ['playerName','riotId','discord','role','rank','champions','availability','experience'];
      if (required.some(key => !clean(data[key])) || data.consent !== true) {
        return Response.json({ error: 'Revisa los campos obligatorios y acepta el uso de datos para continuar.' }, { status: 400 });
      }
      const embedFields = fields.map(([name, value, max]) => ({ name, value: clean(value).slice(0, max) || 'No indicado', inline: name !== 'Experiencia y motivación' && name !== 'Campeones principales' && name !== 'Disponibilidad' }));
      const response = await fetch(webhook, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ allowed_mentions: { parse: [] }, username: 'VoidKings · Tryouts', embeds: [{ title: 'Nueva postulación competitiva', description: `**${clean(data.playerName)}** quiere unirse a VoidKings.`, color: 0x9665e8, fields: embedFields, footer: { text: 'Formulario oficial de VoidKings' }, timestamp: new Date().toISOString() }] }),
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return Response.json({ error: 'Discord no pudo recibir la postulación. Inténtalo nuevamente en unos minutos.' }, { status: 502 });
      return Response.json({ ok: true });
    }
    if (pathname === '/api/sync') {
      if (IS_VERCEL) return Response.json({ error: 'La sincronización no está disponible en el almacenamiento efímero de Vercel. Ejecuta npm run sync localmente y vuelve a desplegar el archivo de datos.' }, { status: 501 });
      if (globalThis.syncing) return Response.json({ error: 'Ya hay una sincronización en curso.' }, { status: 409 });
      globalThis.syncing = true;
      try { const result = await syncAll(); return Response.json(result); }
      finally { globalThis.syncing = false; }
    }
    return Response.json({ error: 'No encontrado' }, { status: 404 });
  } catch (error) {
    return Response.json({ error: error.message || 'Error interno.' }, { status: 500 });
  }
}