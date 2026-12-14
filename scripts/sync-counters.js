import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  WILDRIFTMETA_BASE, COUNTER_INDEX_URL, SITE_HOME_URL,
  extractCounterDirectory, extractPageMeta, extractCounterNames, ROSTER_NAME_BY_SLUG
} from '../lib/wildriftmeta-counters.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUTPUT = path.join(ROOT, 'data', 'wildriftmeta-counters.json');
const USER_AGENT = 'VoidKingsDraftLab/1.2 (champion matchup index; contact via project repository)';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchHtml(url, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { 'user-agent': USER_AGENT, 'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'accept-language': 'es-419,es;q=0.95,en;q=0.7' },
        signal: AbortSignal.timeout(22000),
        redirect: 'follow'
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} al consultar ${url}`);
      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(attempt * 850);
    }
  }
  throw lastError || new Error(`No fue posible consultar ${url}`);
}

async function readPrevious() {
  try { return JSON.parse(await fs.readFile(OUTPUT, 'utf8')); }
  catch { return { champions: {} }; }
}

async function writeAtomic(data) {
  await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
  const temp = `${OUTPUT}.tmp`;
  await fs.writeFile(temp, JSON.stringify(data, null, 2) + '\n');
  await fs.rename(temp, OUTPUT);
}

function extractRootMeta(html) {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/\s+/g, ' ');
  const updatedRaw = text.match(/(?:Updated|Actualizado|Actualizada)\s+((?:20\d{2}-\d{2}-\d{2})|(?:[A-Za-z]{3,9}\s+\d{1,2},?\s+20\d{2}))/i)?.[1] || null;
  const parsedDate = updatedRaw ? new Date(updatedRaw) : null;
  return {
    patch: text.match(/(?:Patch|Parche)\s+(\d+\.\d+[a-z]?)/i)?.[1] || null,
    updated: parsedDate && !Number.isNaN(parsedDate.valueOf()) ? parsedDate.toISOString().slice(0, 10) : null,
    globalRosterCount: Number(text.match(/(\d+)\s+champions\b/i)?.[1] || text.match(/Todos\s+campeones\s+(\d+)/i)?.[1] || text.match(/(\d+)\s+campeones\b/i)?.[1] || 0) || null
  };
}

async function main() {
  console.log('Consultando índice actual de counters de Wild Rift Meta…');
  const [homeHtml, indexHtml] = await Promise.all([fetchHtml(SITE_HOME_URL), fetchHtml(COUNTER_INDEX_URL)]);
  const rootMeta = extractRootMeta(homeHtml);
  const directory = extractCounterDirectory(indexHtml);
  if (!directory.champions.length) throw new Error('El índice /counters/ no devolvió campeones. No se sobrescribirá la caché.');

  const knownSlugs = new Set(ROSTER_NAME_BY_SLUG.keys());
  const previous = await readPrevious();
  const previousChampions = previous.champions || {};
  // Only profiles present in the current index are retained. This prevents stale
  // official edges from champions removed from Wild Rift Meta's counters index.
  const stored = Object.fromEntries(directory.champions
    .filter(entry => previousChampions[entry.slug])
    .map(entry => [entry.slug, previousChampions[entry.slug]]));
  const errors = [];
  let completed = 0;
  const concurrency = 3;
  const startedAt = new Date().toISOString();
  const checkpoint = async (isComplete = false) => {
    const localSlugs = new Set(ROSTER_NAME_BY_SLUG.keys());
    const directorySlugs = new Set(directory.champions.map(entry => entry.slug));
    const mappedLocalCount = directory.champions.filter(entry => localSlugs.has(entry.slug)).length;
    const sourceChampionsNotInLocalRoster = directory.champions.filter(entry => !localSlugs.has(entry.slug)).map(({slug,name}) => ({slug,name}));
    const localChampionsNotInCounterIndex = [...localSlugs].filter(slug => !directorySlugs.has(slug)).map(slug => ({slug,name:ROSTER_NAME_BY_SLUG.get(slug)}));
    const snapshot = {
      schemaVersion: 2, source: WILDRIFTMETA_BASE, indexUrl: COUNTER_INDEX_URL,
      websitePatch: rootMeta.patch || extractPageMeta(indexHtml).patch, websiteUpdated: rootMeta.updated || extractPageMeta(indexHtml).snapshotDate, websiteCatalogCount: rootMeta.globalRosterCount || directory.siteRosterCount, indexMeta: extractPageMeta(indexHtml),
      syncStartedAt: startedAt, syncedAt: new Date().toISOString(), indexCount: directory.count,
      directoryCount: directory.champions.length, siteRosterCount: directory.siteRosterCount || rootMeta.globalRosterCount, localRosterCount: localSlugs.size, mappedLocalCount,
      complete: !!isComplete, catalogCoverageComplete: !!isComplete && localChampionsNotInCounterIndex.length === 0,
      coverage: { profilesComplete: completed, profilesTarget: directory.champions.length, mappedToLocalRoster: mappedLocalCount, sourceChampionsNotInLocalRoster, localChampionsNotInCounterIndex, catalogCoverageComplete: !!isComplete && localChampionsNotInCounterIndex.length === 0 },
      champions: stored, errors: [...errors]
    };
    await writeAtomic(snapshot);
  };

  for (let offset = 0; offset < directory.champions.length; offset += concurrency) {
    const batch = directory.champions.slice(offset, offset + concurrency);
    await Promise.all(batch.map(async entry => {
      const counteredByUrl = `${WILDRIFTMETA_BASE}/champions/${entry.slug}/countered-by/`;
      const countersUrl = `${WILDRIFTMETA_BASE}/champions/${entry.slug}/counters/`;
      const old = previousChampions[entry.slug] || {}; 
      let counteredBy = old.counteredBy || [];
      let counters = old.counters || [];
      let counteredByMeta = old.counteredByMeta || null;
      let countersMeta = old.countersMeta || null;
      let counteredByOk = false;
      let countersOk = false;

      try {
        const html = await fetchHtml(counteredByUrl);
        counteredBy = extractCounterNames(html, entry.slug, knownSlugs, entry.counteredByExpected);
        counteredByMeta = extractPageMeta(html);
        counteredByOk = true;
      } catch (error) {
        errors.push({ champion: entry.name, view: 'countered-by', error: error.message });
      }
      try {
        const html = await fetchHtml(countersUrl);
        counters = extractCounterNames(html, entry.slug, knownSlugs, entry.countersExpected);
        countersMeta = extractPageMeta(html);
        countersOk = true;
      } catch (error) {
        errors.push({ champion: entry.name, view: 'counters', error: error.message });
      }

      stored[entry.slug] = {
        slug: entry.slug,
        name: entry.name,
        counteredBy,
        counters,
        counteredByExpected: entry.counteredByExpected,
        countersExpected: entry.countersExpected,
        counteredByMeta,
        countersMeta,
        urls: { counteredBy: counteredByUrl, counters: countersUrl },
        fetchedAt: new Date().toISOString(),
        status: counteredByOk && countersOk ? 'complete' : 'partial',
        refreshed: { counteredBy: counteredByOk, counters: countersOk }
      };
      if (counteredByOk && countersOk) completed++;
    }));
    await checkpoint(false);
    console.log(`Procesados ${Math.min(offset + batch.length, directory.champions.length)}/${directory.champions.length} campeones · ${completed} perfiles completos · ${errors.length} errores`);
    await sleep(450);
  }

  const localSlugs = new Set(ROSTER_NAME_BY_SLUG.keys());
  const directorySlugs = new Set(directory.champions.map(entry => entry.slug));
  const mapped = directory.champions.filter(entry => localSlugs.has(entry.slug)).length;
  const unmatchedSource = directory.champions.filter(entry => !localSlugs.has(entry.slug)).map(entry => ({ slug: entry.slug, name: entry.name }));
  const missingSource = [...localSlugs].filter(slug => !directorySlugs.has(slug)).map(slug => ({ slug, name: ROSTER_NAME_BY_SLUG.get(slug) }));
  const complete = completed === directory.champions.length && errors.length === 0 && mapped === directory.champions.length;

  const result = {
    schemaVersion: 2, source: WILDRIFTMETA_BASE, indexUrl: COUNTER_INDEX_URL,
    websitePatch: rootMeta.patch || extractPageMeta(indexHtml).patch, websiteUpdated: rootMeta.updated || extractPageMeta(indexHtml).snapshotDate, websiteCatalogCount: rootMeta.globalRosterCount || directory.siteRosterCount, indexMeta: extractPageMeta(indexHtml),
    syncStartedAt: startedAt, syncedAt: new Date().toISOString(), indexCount: directory.count,
    directoryCount: directory.champions.length, siteRosterCount: directory.siteRosterCount || rootMeta.globalRosterCount, localRosterCount: localSlugs.size, mappedLocalCount: mapped,
    complete, catalogCoverageComplete: complete && missingSource.length === 0,
    coverage: { profilesComplete: completed, profilesTarget: directory.champions.length, mappedToLocalRoster: mapped, sourceChampionsNotInLocalRoster: unmatchedSource, localChampionsNotInCounterIndex: missingSource, catalogCoverageComplete: complete && missingSource.length === 0 },
    champions: stored, errors
  };

  await writeAtomic(result);
  console.log('\nSincronización de counters terminada.');
  console.log(JSON.stringify({
    complete: result.complete,
    sourcePatch: result.websitePatch,
    websiteUpdated: result.websiteUpdated,
    indexCount: result.indexCount,
    directoryCount: result.directoryCount,
    mappedLocalCount: result.mappedLocalCount,
    profilesComplete: completed,
    errors: errors.length,
    localChampionsWithoutSourcePage: missingSource.length,
    catalogCoverageComplete: result.catalogCoverageComplete
  }, null, 2));
  if (!complete) process.exitCode = 2;
}

main().catch(error => {
  console.error('\nNo se actualizó el archivo de counters. La caché anterior se conserva.');
  console.error(error);
  process.exitCode = 1;
});
