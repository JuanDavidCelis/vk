import { ROSTER } from '../public/js/data.js';

export const WILDRIFTMETA_ROOT = 'https://www.wildriftmeta.com';
export const WILDRIFTMETA_BASE = `${WILDRIFTMETA_ROOT}/es-419`;
export const COUNTER_INDEX_URL = `${WILDRIFTMETA_BASE}/counters/`;
export const SITE_HOME_URL = `${WILDRIFTMETA_BASE}/`;

const ALIASES = {
  "aurelion-sol": 'Aurelion Sol',
  "cho-gath": "Cho'Gath",
  "dr-mundo": 'Dr. Mundo',
  "jarvan-iv": 'Jarvan IV',
  "kai-sa": "Kai'Sa",
  "k-sante": "K'Sante",
  "kha-zix": "Kha'Zix",
  "kog-maw": "Kog'Maw",
  "lee-sin": 'Lee Sin',
  "master-yi": 'Master Yi',
  "miss-fortune": 'Miss Fortune',
  "nunu-willump": 'Nunu & Willump',
  "rek-sai": "Rek'Sai",
  "twisted-fate": 'Twisted Fate',
  "vel-koz": "Vel'Koz",
  "wukong": 'Wukong'
};

export function normalizeText(value = '') {
  return decodeEntities(String(value).replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ').trim();
}

export function decodeEntities(value = '') {
  return String(value)
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

export function championSlug(name) {
  const known = {
    "aurelion sol": 'aurelion-sol', "cho'gath": 'cho-gath', 'dr. mundo': 'dr-mundo',
    'jarvan iv': 'jarvan-iv', "kai'sa": 'kai-sa', "k'sante": 'k-sante',
    "kha'zix": 'kha-zix', "kog'maw": 'kog-maw', 'lee sin': 'lee-sin',
    'master yi': 'master-yi', 'miss fortune': 'miss-fortune',
    'nunu & willump': 'nunu-willump', "rek'sai": 'rek-sai',
    'twisted fate': 'twisted-fate', "vel'koz": 'vel-koz', 'wukong': 'wukong'
  };
  const key = String(name).trim().toLowerCase();
  return known[key] || key.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const ROSTER_NAME_BY_SLUG = new Map(
  ROSTER.split('\n').map(line => line.split('|')[0]).filter(Boolean).map(name => [championSlug(name), name])
);

function allAnchors(html) {
  return [...String(html).matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    .map(match => ({ href: decodeEntities(match[1]), text: normalizeText(match[2]) }));
}

function pathSlug(href, pattern) {
  try {
    const url = new URL(href, WILDRIFTMETA_BASE);
    const pathname = url.pathname.replace(/^\/(?:es-419|en|pt-br|vi|ko)(?=\/)/i, '');
    return pathname.match(pattern)?.[1] || null;
  } catch {
    return null;
  }
}

export function extractCounterDirectory(html) {
  const champions = new Map();
  for (const anchor of allAnchors(html)) {
    const slug = pathSlug(anchor.href, /^\/champions\/([^/]+)\/countered-by\/?$/i);
    if (!slug || champions.has(slug)) continue;
    const name = ROSTER_NAME_BY_SLUG.get(slug) || anchor.text
      .replace(/\s*\d+\s*(?:threats?|amenazas?).*$/i, '')
      .replace(/^best\s+/i, '').replace(/\s+counters?\s*&\s*matchups?.*$/i, '').trim() || slug.replace(/-/g, ' ');
    const countMatch = anchor.text.match(/(\d+)\s*(?:threats?|amenazas?).*?(\d+)\s*(?:favorable matchups?|enfrentamientos\s+favorables)/i);
    champions.set(slug, {
      slug,
      name,
      counteredByExpected: countMatch ? Number(countMatch[1]) : null,
      countersExpected: countMatch ? Number(countMatch[2]) : null,
      url: `${WILDRIFTMETA_BASE}/champions/${slug}/countered-by/`
    });
  }
  const text = normalizeText(html);
  // The directory's champion profile links are the authoritative counter-page count.
  // The footer's global roster count is a separate number and can be larger.
  const directoryCount = champions.size;
  const siteRosterCount = Number(text.match(/(\d+)\s+champions\b/i)?.[1] || text.match(/(\d+)\s+campeones\b/i)?.[1] || text.match(/Todos\s+campeones\s+(\d+)/i)?.[1] || 0) || null;
  return { champions: [...champions.values()], count: directoryCount, siteRosterCount };
}

export function extractPageMeta(html) {
  const text = normalizeText(html);
  return {
    patch: text.match(/\bPatch\s+(\d+\.\d+[a-z]?)\b/i)?.[1] || text.match(/\bParche\s+(\d+\.\d+[a-z]?)\b/i)?.[1] || null,
    snapshotDate: text.match(/\bSnapshot\s+(20\d{2}-\d{2}-\d{2})\b/i)?.[1] ||
      text.match(/\bData reviewed\s+(20\d{2}-\d{2}-\d{2})\b/i)?.[1] ||
      text.match(/\bUpdated\s+(20\d{2}-\d{2}-\d{2})\b/i)?.[1] ||
      text.match(/\bActualizad[oa]\s+(20\d{2}-\d{2}-\d{2})\b/i)?.[1] ||
      text.match(/\bRevisado\s+(20\d{2}-\d{2}-\d{2})\b/i)?.[1] || null
  };
}

export function extractCounterNames(html, currentSlug, knownSlugs, expectedCount = null) {
  if (Number.isInteger(expectedCount) && expectedCount === 0) return [];
  const out = [];
  const seen = new Set();
  for (const anchor of allAnchors(html)) {
    const slug = pathSlug(anchor.href, /^\/champions\/([^/]+)\/?$/i);
    if (!slug || slug === currentSlug || seen.has(slug) || !knownSlugs.has(slug)) continue;
    seen.add(slug);
    out.push({ slug, name: ROSTER_NAME_BY_SLUG.get(slug) || anchor.text || slug.replace(/-/g, ' ') });
    if (Number.isInteger(expectedCount) && out.length >= expectedCount) break;
  }
  if (Number.isInteger(expectedCount) && out.length !== expectedCount) {
    throw new Error(`Se esperaban ${expectedCount} matchups y se extrajeron ${out.length}. La estructura de Wild Rift Meta pudo cambiar.`);
  }
  // Una página con cero matchups publicados es válida si el índice confirma 0.
  if (!out.length && expectedCount !== 0) throw new Error('No se encontraron campeones enlazados en la página de enfrentamientos.');
  return out.map((item, index) => ({ ...item, order: index + 1 }));
}

export function buildCounterRecord({ directoryEntry, counteredByHtml, countersHtml, syncedAt, knownSlugs = new Set(ROSTER_NAME_BY_SLUG.keys()) }) {
  return {
    slug: directoryEntry.slug,
    name: directoryEntry.name,
    counteredBy: extractCounterNames(counteredByHtml, directoryEntry.slug, directoryEntry.knownSlugs || knownSlugs, directoryEntry.counteredByExpected),
    counters: extractCounterNames(countersHtml, directoryEntry.slug, directoryEntry.knownSlugs || knownSlugs, directoryEntry.countersExpected),
    counteredByMeta: extractPageMeta(counteredByHtml),
    countersMeta: extractPageMeta(countersHtml),
    urls: {
      counteredBy: `${WILDRIFTMETA_BASE}/champions/${directoryEntry.slug}/countered-by/`,
      counters: `${WILDRIFTMETA_BASE}/champions/${directoryEntry.slug}/counters/`
    },
    syncedAt
  };
}
