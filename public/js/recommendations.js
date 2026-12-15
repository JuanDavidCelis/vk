const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const unique = values => [...new Set(values)];

// Additional tactical tags for roster entries whose source profile is too broad
// to support matchup analysis. These tags are local analysis, never Wild Rift Meta data.
const ARCHETYPE_OVERRIDES = {
  Blitzcrank: ['engage', 'pick', 'tank'], Caitlyn: ['poke', 'aa', 'pick'],
  'Dr. Mundo': ['tank', 'scale'], Gnar: ['poke', 'tank'], Graves: ['aa', 'scale'],
  Hecarim: ['engage', 'dive'], Janna: ['peel', 'disengage'], Jayce: ['poke', 'pick'],
  Karma: ['poke', 'peel'], Lulu: ['peel', 'disengage'], Milio: ['peel', 'disengage'],
  Nasus: ['tank', 'scale'], Pyke: ['pick', 'dive', 'engage'], Renekton: ['dive', 'engage'],
  Seraphine: ['poke', 'peel', 'disengage'], Shyvana: ['dive', 'scale'],
  Sion: ['tank', 'engage', 'scale'], Sona: ['peel', 'scale'], Soraka: ['peel', 'scale'],
  Tryndamere: ['dive', 'scale', 'aa'], 'Xin Zhao': ['dive', 'engage'],
  Yuumi: ['peel', 'scale'], Zilean: ['peel', 'disengage', 'scale']
};

function archetypeTags(data, name) {
  return unique([...(data?.t || []), ...(ARCHETYPE_OVERRIDES[name] || [])]);
}

/** Returns a strategy only on our actual opening pick or final pick turn. */
export function detectPickMode({ teamSide, turnSide, pickIndex }) {
  if (teamSide !== turnSide) return 'balanced';
  if (teamSide === 'b' && pickIndex === 0) return 'first';
  if (teamSide === 'r' && pickIndex === 9) return 'last';
  return 'balanced';
}

function champData(champions, name) {
  return champions?.[name] || { n: name, r: [], t: [], c: [] };
}

/**
 * Matchup evidence is deliberately split into explicit matchup data and
 * composition-level signals. A tag interaction is never presented as a
 * verified lane counter.
 */
export function matchupEvidence(candidateName, enemyName, champions) {
  const candidate = champData(champions, candidateName);
  const enemy = champData(champions, enemyName);
  const candidateTags = archetypeTags(candidate, candidateName);
  const enemyTags = archetypeTags(enemy, enemyName);

  // The app initializes official arrays for every roster item. A relationship is
  // considered source-backed only when a profile or actual edge is present.
  const candidateCounters = Array.isArray(candidate.officialCounters) ? candidate.officialCounters : (candidate.c || []);
  const enemyCounters = Array.isArray(enemy.officialCounters) ? enemy.officialCounters : (enemy.c || []);
  const candidateCounteredBy = Array.isArray(candidate.officialCounteredBy) ? candidate.officialCounteredBy : [];
  const enemyCounteredBy = Array.isArray(enemy.officialCounteredBy) ? enemy.officialCounteredBy : [];
  const candidateLegacy = candidate.legacyCounters || [];
  const enemyLegacy = enemy.legacyCounters || [];
  const directWin = candidateCounters.includes(enemyName) || enemyCounteredBy.includes(candidateName);
  const directLoss = candidateCounteredBy.includes(enemyName) || enemyCounters.includes(candidateName);
  const localWin = candidateLegacy.includes(enemyName);
  const localLoss = enemyLegacy.includes(candidateName);
  const hasOfficialEdge = directWin || directLoss;
  const sourceBacked = hasOfficialEdge && (!!candidate.counterProfile || !!enemy.counterProfile || candidateCounters.length > 0 || enemyCounters.length > 0 || candidateCounteredBy.length > 0 || enemyCounteredBy.length > 0);
  const indirectReasons = [];
  const has = (list, ...tags) => tags.some(tag => list.includes(tag));

  if (has(candidateTags, 'antiaa') && enemyTags.includes('aa')) {
    indirectReasons.push('Reduce el impacto del daño basado en ataques básicos');
  }
  if (candidateTags.includes('antitank') && enemyTags.includes('tank')) {
    indirectReasons.push('Aporta daño o herramientas para desgastar la frontline');
  }
  if (has(candidateTags, 'peel', 'disengage') && has(enemyTags, 'dive', 'engage', 'pick')) {
    indirectReasons.push('Protege carries y corta entradas o capturas del rival');
  }
  if (has(candidateTags, 'engage', 'dive', 'pick') && has(enemyTags, 'poke', 'scale')) {
    indirectReasons.push('Puede iniciar sobre objetivos vulnerables antes de que el rival controle el ritmo');
  }
  if (candidateTags.includes('dive') && has(enemyTags, 'poke', 'aa', 'ap')) {
    indirectReasons.push('Puede alcanzar backline y campeones dependientes de rango');
  }
  if (candidateTags.includes('pick') && has(enemyTags, 'scale', 'poke', 'aa')) {
    indirectReasons.push('Puede aislar un objetivo clave y negar tiempo de escalado o posicionamiento');
  }
  if (candidateTags.includes('poke') && has(enemyTags, 'tank', 'engage', 'dive')) {
    indirectReasons.push('Puede desgastar antes de que el rival encuentre una entrada');
  }
  if (candidateTags.includes('disengage') && enemyTags.includes('engage')) {
    indirectReasons.push('Puede negar la iniciación y separar al rival de sus objetivos');
  }
  if (candidateTags.includes('tank') && has(enemyTags, 'dive', 'pick')) {
    indirectReasons.push('Añade frontline para absorber presión y proteger la formación');
  }
  if (candidateTags.includes('engage') && enemyTags.includes('scale')) {
    indirectReasons.push('Permite acelerar el ritmo y forzar objetivos antes del escalado');
  }
  if (has(candidateTags, 'engage', 'pick') && has(enemyTags, 'peel', 'disengage')) {
    indirectReasons.push('Puede presionar la línea de soporte y forzar recursos defensivos antes de los objetivos');
  }
  if (has(candidateTags, 'peel', 'disengage') && enemyTags.includes('pick')) {
    indirectReasons.push('Reduce oportunidades de captura y protege al objetivo prioritario');
  }
  if (candidateTags.includes('antitank') && enemyTags.includes('scale')) {
    indirectReasons.push('Aporta presión sostenida para disputar la frontline durante peleas largas');
  }
  if (candidateTags.includes('scale') && has(enemyTags, 'dive', 'engage')) {
    indirectReasons.push('Puede responder con escalado y recursos de pelea extendida si sobrevive a la presión inicial');
  }

  return {
    directWin,
    directLoss,
    localWin,
    localLoss,
    antiAutoAttack: candidateTags.includes('antiaa') && enemyTags.includes('aa'),
    antiTank: candidateTags.includes('antitank') && enemyTags.includes('tank'),
    indirectReasons: unique(indirectReasons),
    directSource: hasOfficialEdge ? (sourceBacked ? 'Wild Rift Meta' : 'Catálogo local heredado') : null,
    hasOfficialProfile: !!(candidate.counterProfile || enemy.counterProfile),
    sourceBacked
  };
}

/**
 * Always returns a useful draft response when champions remain available. The
 * fallback tier is explicitly a role option, never mislabeled as a counter.
 */
export function rankCounterResponses({ enemyName, targetRole = null, champions, availableNames = [], getRoles, limit = 4 }) {
  const enemy = champData(champions, enemyName);
  const names = unique(availableNames);
  const direct = [], local = [], indirect = [], roleFallback = [];
  for (const name of names) {
    if (!name || name === enemyName) continue;
    const data = champData(champions, name);
    const roles = (getRoles?.(name) || data.r || []).filter(Boolean);
    const natural = targetRole ? (data.r || []).includes(targetRole) : true;
    const canFillRole = !targetRole || roles.includes(targetRole) || (data.r || []).includes(targetRole);
    if (!canFillRole) continue;
    const evidence = matchupEvidence(name, enemyName, champions);
    const base = { n: name, r: targetRole || roles[0] || data.r?.[0] || '', natural, reasons: [], labels: [] };
    if (evidence.directWin) {
      const score = 100 + (natural ? 14 : 0) - (evidence.directLoss ? 18 : 0) + Math.max(0, (5 - (roles.length || 1)));
      direct.push({ ...base, score, type: 'direct', labels: ['COUNTER DIRECTO'], reasons: ['Wild Rift Meta registra una relación favorable contra este campeón.'], source: evidence.directSource || 'Wild Rift Meta' });
      continue;
    }
    if (evidence.localWin && !evidence.localLoss) {
      const score = 78 + (natural ? 12 : 0) - (evidence.directLoss ? 12 : 0);
      local.push({ ...base, score, type: 'local', labels: ['COUNTER LOCAL'], reasons: ['El catálogo táctico interno del equipo registra este enfrentamiento como favorable; conviene validarlo en scrims.'], source: 'Heurística local de VoidKings' });
      continue;
    }
    if (evidence.indirectReasons.length) {
      const score = 55 + evidence.indirectReasons.length * 8 + (natural ? 10 : 0) - (evidence.directLoss ? 15 : 0);
      indirect.push({ ...base, score, type: 'indirect', labels: ['COUNTER INDIRECTO'], reasons: evidence.indirectReasons, source: 'Inferencia táctica por arquetipos (no estadística oficial)' });
      continue;
    }
    const score = 20 + (natural ? 12 : 0) + Math.min(4, roles.length);
    roleFallback.push({ ...base, score, type: 'role', labels: ['ALTERNATIVA POR ROL'], reasons: [targetRole ? `Opción natural para ${targetRole}. No hay evidencia directa publicada ni interacción de arquetipos suficiente para llamarla counter.` : 'Alternativa de draft por rol natural; no se ha verificado una ventaja directa o indirecta.'], source: 'Compatibilidad de rol, no counter' });
  }
  const byScore = (a, b) => b.score - a.score || a.n.localeCompare(b.n);
  direct.sort(byScore); local.sort(byScore); indirect.sort(byScore); roleFallback.sort(byScore);
  return { direct: direct.slice(0, limit), local: local.slice(0, limit), indirect: indirect.slice(0, limit), roleFallback: roleFallback.slice(0, limit), totalAvailable: names.length };
}

function currentTagCounts(picks, champions) {
  const counts = Object.create(null);
  for (const pick of picks || []) {
    for (const tag of archetypeTags(champData(champions, pick.ch), pick.ch)) counts[tag] = (counts[tag] || 0) + 1;
  }
  return counts;
}

/** Score one champion in one role. The score is a prioritization index, not a win probability. */
export function scorePickCandidate({
  name, role, champions, myPicks = [], enemyPicks = [], stats = {},
  preferredComp = null, mode = 'balanced'
}) {
  const candidate = champData(champions, name);
  const natural = (candidate.r || []).includes(role);
  const tags = archetypeTags(candidate, name);
  const teamTags = currentTagCounts(myPicks, champions);
  const reasons = [];
  const labels = [];
  let score = 50;
  let directWins = 0;
  let directLosses = 0;
  let localWins = 0;
  let localLosses = 0;
  let softCounters = 0;
  let directSource = null;

  if (natural) {
    score += 11;
    reasons.push('Rol natural');
  } else {
    score -= 8;
    reasons.push('Flex fuera de rol natural');
  }

  for (const enemy of enemyPicks) {
    const evidence = matchupEvidence(name, enemy.ch, champions);
    const sameLane = enemy.role === role;
    if (evidence.directWin) {
      directWins++;
      score += sameLane ? 18 : 8;
      reasons.push(sameLane ? `Counter directo a ${enemy.ch}` : `Ventaja registrada sobre ${enemy.ch}`);
    }
    if (evidence.directLoss) {
      directLosses++;
      score -= sameLane ? 19 : 8;
      reasons.push(sameLane ? `Riesgo: ${enemy.ch} tiene ventaja registrada` : `${enemy.ch} puede castigar este pick`);
    }
    if (evidence.localWin) { localWins++; score += sameLane ? 9 : 4; reasons.push(`Respuesta táctica local frente a ${enemy.ch}`); }
    if (evidence.localLoss) { localLosses++; score -= sameLane ? 8 : 4; reasons.push(`Advertencia local de matchup contra ${enemy.ch}`); }
    if (evidence.directWin || evidence.directLoss) directSource = evidence.directSource;
    if (evidence.indirectReasons.length) {
      softCounters++;
      score += (sameLane ? 3.5 : 2) * evidence.indirectReasons.length;
      reasons.push(...evidence.indirectReasons.map(reason => `${reason} frente a ${enemy.ch}`));
    }
  }

  if (tags.includes('tank') && !teamTags.tank) { score += 5; reasons.push('Aporta frontline'); }
  if (tags.includes('engage') && !teamTags.engage) { score += 4; reasons.push('Aporta iniciación'); }
  if ((tags.includes('peel') || tags.includes('disengage')) && !(teamTags.peel || teamTags.disengage)) { score += 3; reasons.push('Aporta protección / disengage'); }
  if (tags.includes('ap') && !teamTags.ap && teamTags.ad >= 2) { score += 6; reasons.push('Equilibra el daño con AP'); }
  if (tags.includes('ad') && !teamTags.ad && teamTags.ap >= 2) { score += 6; reasons.push('Equilibra el daño con AD'); }
  if (tags.includes('antitank') && (teamTags.tank || enemyPicks.some(p => champData(champions, p.ch).t.includes('tank')))) {
    score += 3;
    reasons.push('Herramienta antitanque');
  }

  const compRolePicks = preferredComp?.roles?.[role] || [];
  const compIndex = compRolePicks.indexOf(name);
  if (compIndex >= 0) {
    score += Math.max(2, 7 - compIndex * 1.5);
    reasons.push(`Encaja en ${preferredComp.name || 'la composición recomendada'}`);
  }

  const stat = stats[name];
  if (Number.isFinite(stat?.w)) {
    const metaAdj = clamp((stat.w - 50) * 0.35, -2.5, 2.5);
    score += metaAdj;
    if (stat.w >= 53) reasons.push(`WR local de referencia ${stat.w.toFixed(1)}%`);
  }

  if (mode === 'first' && (candidate.r || []).length > 1) {
    score += 6;
    reasons.push('Flex: oculta mejor la asignación de línea');
  }
  if (mode === 'last' && directWins > 0) {
    score += 4;
    reasons.push('Aprovecha la información revelada por el rival');
  }

  if (directWins > directLosses && directWins > 0) labels.push('COUNTER DIRECTO');
  if (localWins > localLosses && localWins > 0 && directWins === 0) labels.push('COUNTER LOCAL');
  if (softCounters > 0) labels.push('COUNTER INDIRECTO');
  if ((candidate.r || []).length > 1) labels.push('FLEX');
  if (stat?.w >= 53) labels.push('WR LOCAL');
  if (directLosses > directWins) labels.push('RIESGO DE MATCHUP');

  const confidence = directWins + directLosses > 0 ? 'matchup directo publicado' : localWins + localLosses > 0 ? 'referencia táctica local' : softCounters > 0 ? 'counter indirecto inferido por arquetipo' : 'alternativa por rol; sin counter publicado';
  return {
    n: name, r: role, s: Math.round(clamp(score)), natural,
    directWins, directLosses, localWins, localLosses, softCounters, directSource,
    labels: unique(labels), reasons: unique(reasons).slice(0, 4), confidence
  };
}

/** Rank unique champion/role suggestions; the caller supplies the current availability rules. */
export function rankPickCandidates({
  champions, availableNames, myPicks = [], enemyPicks = [], stats = {},
  getRoles, preferredComp = null, mode = 'balanced', limit = 6
}) {
  const ranked = [];
  for (const name of availableNames || []) {
    const roles = (getRoles?.(name) || []).filter(Boolean);
    if (!roles.length) continue;
    const options = roles.map(role => scorePickCandidate({
      name, role, champions, myPicks, enemyPicks, stats, preferredComp, mode
    }));
    options.sort((a, b) => b.s - a.s || Number(b.natural) - Number(a.natural));
    if (options[0]) ranked.push(options[0]);
  }
  ranked.sort((a, b) => b.s - a.s || Number(b.natural) - Number(a.natural) || a.n.localeCompare(b.n));
  return ranked.slice(0, limit).map((item, index) => ({ ...item, rank: index + 1, best: index === 0 }));
}

/**
 * Ban score combines repeated opponent picks, threats to our current/projected
 * composition and meta ban pressure. Historical rate data is intentionally
 * capped so stale win/ban snapshots cannot dominate matchup evidence.
 */
export function rankBanCandidates({
  champions, availableNames, ownPicks = [], enemyPicks = [], enemyHistoryPicks = [], phase = 'ban-first',
  stats = {}, preferredComp = null, comps = [], limit = 6
}) {
  const history = new Map();
  for (const item of enemyHistoryPicks) {
    const name = typeof item === 'string' ? item : item?.ch;
    if (name) history.set(name, (history.get(name) || 0) + 1);
  }
  const projected = [...ownPicks];
  if (preferredComp?.roles) {
    for (const [role, names] of Object.entries(preferredComp.roles)) {
      if (projected.some(p => p.role === role)) continue;
      const name = (names || []).find(ch => (availableNames || []).includes(ch) && champData(champions, ch).r.includes(role));
      if (name) projected.push({ ch: name, role });
    }
  }
  const compThreats = comps.flatMap(comp => Object.entries(comp.roles || {}).flatMap(([role, names]) =>
    (names || []).map(ch => ({ role, ch }))));
  const enemyFilledRoles = new Set(enemyPicks.map(pick => pick.role).filter(Boolean));
  const enemyOpenRoles = ['B','J','M','A','S'].filter(role => !enemyFilledRoles.has(role));
  const enemyPlanTags = new Set(enemyPicks.flatMap(pick => archetypeTags(champData(champions, pick.ch), pick.ch))
    .filter(tag => ['engage','dive','pick','poke','peel','scale','tank','aa'].includes(tag)));

  const result = [];
  for (const name of availableNames || []) {
    const data = champData(champions, name);
    const reasons = [];
    let score = 0;
    const comfort = history.get(name) || 0;
    if (comfort) {
      score += 22 + Math.min(comfort - 1, 2) * 7;
      reasons.push(`Pick habitual del rival (${comfort} ${comfort === 1 ? 'vez' : 'veces'} en la serie)`);
    }

    const threats = projected.map(p => ({ ...p, evidence: matchupEvidence(name, p.ch, champions) }));
    const threatens = threats.filter(p => p.evidence.directWin);
    const localThreats = threats.filter(p => !p.evidence.directWin && p.evidence.localWin);
    if (threatens.length) {
      score += Math.min(30, threatens.length * 9);
      reasons.push(`Amenaza directa publicada a ${threatens.map(p => p.ch).slice(0, 3).join(', ')}`);
    }
    if (localThreats.length) {
      score += Math.min(10, localThreats.length * 4);
      reasons.push(`Amenaza táctica local a ${localThreats.map(p => p.ch).slice(0, 2).join(', ')}`);
    }
    const compThreatCount = compThreats.filter(p => matchupEvidence(name, p.ch, champions).directWin).length;
    const compLocalThreatCount = compThreats.filter(p => matchupEvidence(name, p.ch, champions).localWin).length;
    if (compThreatCount) {
      score += Math.min(12, compThreatCount * 2);
      reasons.push('Puede castigar opciones de la composición objetivo');
    } else if (compLocalThreatCount) {
      score += Math.min(6, compLocalThreatCount);
      reasons.push('Tiene respuestas tácticas locales contra la composición objetivo');
    }

    if (phase === 'ban-second' && enemyPicks.length) {
      const candidateTags = archetypeTags(data, name);
      const styleOverlap = candidateTags.filter(tag => enemyPlanTags.has(tag)).length;
      const coversOpenRole = (data.r || []).some(role => enemyOpenRoles.includes(role));
      if (styleOverlap) {
        score += Math.min(5, styleOverlap * 1.25);
        reasons.push('Encaja con el estilo que el rival ya reveló');
      }
      if (coversOpenRole && styleOverlap) {
        score += 1.5;
        reasons.push('Puede completar una posición libre de la composición rival');
      }
    }

    const stat = stats[name];
    if (Number.isFinite(stat?.b)) {
      const banAdj = stat.b >= 20 ? 3.5 : stat.b >= 12 ? 3 : stat.b >= 6 ? 2 : stat.b >= 3 ? 1 : stat.b >= 1 ? 0.5 : 0;
      score += banAdj;
      if (stat.b >= 6) reasons.push(`Ban rate local de referencia ${stat.b.toFixed(1)}%`);
    }
    if (Number.isFinite(stat?.w) && stat.w >= 53) {
      score += Math.min(1.5, (stat.w - 50) * 0.25);
      reasons.push(`WR local de referencia ${stat.w.toFixed(1)}%`);
    }
    if ((data.r || []).length > 1) {
      score += 2;
      reasons.push('Flex de varias posiciones');
    }
    if (!reasons.length) continue;
    result.push({ n: name, r: data.r?.[0] || '', s: Math.round(score), reasons: unique(reasons).slice(0, 4), comfort, threats: threatens.length, banRate: stat?.b ?? null });
  }
  result.sort((a, b) => b.s - a.s || b.comfort - a.comfort || a.n.localeCompare(b.n));
  return result.slice(0, limit).map((item, index) => ({ ...item, rank: index + 1, priority: index === 0 ? 'PRIORIDAD ALTA' : index < 3 ? 'PRIORIDAD MEDIA' : 'ALTERNATIVA' }));
}

/** Estimate a composition's fit using lane availability, coverage and explicit matchups. */
export function scoreComposition(comp, {
  champions, myPicks = [], enemyPicks = [], availableNames = [], stats = {}, mode = 'balanced'
}) {
  let score = 50;
  const reasons = [];
  const projected = [...myPicks];
  let covered = 0;
  let flexible = 0;
  let lastPickRole = null;
  let lastPickChampion = null;
  let lastPickIsCounter = false;
  for (const role of ['B', 'J', 'M', 'A', 'S']) {
    const current = myPicks.find(p => p.role === role);
    const options = (comp.roles?.[role] || []).filter(name => availableNames.includes(name) && champData(champions, name).r.includes(role));
    if (current) {
      covered++;
      if ((comp.roles?.[role] || []).includes(current.ch)) score += 4;
      else score -= 1;
      continue;
    }
    if (options.length) {
      score += Math.min(6, 2 + options.length);
      const chosen = options[0];
      projected.push({ ch: chosen, role });
      if (champData(champions, chosen).r.length > 1) flexible++;
    } else score -= 5;
  }

  const tags = currentTagCounts(projected, champions);
  if (tags.tank > 0) score += 3; else { score -= 5; reasons.push('Necesita más frontline'); }
  if (tags.engage > 0) score += 3; else { score -= 4; reasons.push('Iniciación limitada'); }
  if (tags.ap > 0 && tags.ad > 0) score += 4;
  else if (tags.ap > 0 || tags.ad > 0) { score -= 3; reasons.push('Daño poco equilibrado'); }
  if (tags.peel || tags.disengage) score += 2;
  if (mode === 'first' && flexible > 0) {
    score += Math.min(7, flexible * 2.5);
    reasons.push(`Apertura flexible: ${flexible} posición(es) con opciones de flex`);
  }

  if (mode === 'last') {
    const openRoles = ['B', 'J', 'M', 'A', 'S'].filter(role => !myPicks.some(p => p.role === role));
    if (openRoles.length === 1) {
      const role = openRoles[0];
      const laneCandidates = (comp.roles?.[role] || []).filter(name => availableNames.includes(name) && champData(champions, name).r.includes(role));
      const scoredLaneCandidates = laneCandidates.map(name => {
        let wins = 0, losses = 0, localWins = 0, localLosses = 0, indirect = 0, matchupScore = 0;
        for (const enemy of enemyPicks) {
          const evidence = matchupEvidence(name, enemy.ch, champions);
          if (evidence.directWin) { wins++; matchupScore += enemy.role === role ? 18 : 8; }
          if (evidence.directLoss) { losses++; matchupScore -= enemy.role === role ? 19 : 8; }
          if (evidence.localWin) { localWins++; matchupScore += enemy.role === role ? 9 : 4; }
          if (evidence.localLoss) { localLosses++; matchupScore -= enemy.role === role ? 8 : 4; }
          if (evidence.indirectReasons.length) { indirect++; matchupScore += (enemy.role === role ? 4 : 2) * Math.min(2, evidence.indirectReasons.length); }
        }
        return { name, wins, losses, localWins, localLosses, indirect, matchupScore };
      }).sort((a, b) => b.matchupScore - a.matchupScore || b.wins - a.wins || b.indirect - a.indirect);
      const lastOption = scoredLaneCandidates[0];
      if (lastOption) {
        lastPickRole = role;
        lastPickChampion = lastOption.name;
        lastPickIsCounter = lastOption.wins > lastOption.losses && lastOption.wins > 0;
        score += clamp(lastOption.matchupScore / 3, -8, 12);
        if (lastOption.wins > lastOption.losses && lastOption.wins > 0) {
          reasons.push(`${lastOption.name} disponible para Last Pick en ${role}: ${lastOption.wins} counter(s) directo(s) publicado(s)`);
        } else if (lastOption.localWins > lastOption.localLosses && lastOption.localWins > 0) {
          reasons.push(`${lastOption.name} disponible para Last Pick en ${role}: respuesta táctica local por validar`);
        } else if (lastOption.indirect > 0) {
          reasons.push(`${lastOption.name} disponible para Last Pick en ${role}: ${lastOption.indirect} respuesta(s) indirecta(s) por composición`);
        } else if (!lastOption.wins && !lastOption.losses) {
          reasons.push(`Mantiene opciones naturales para cerrar ${role}; sin counter directo publicado`);
        }
      } else {
        reasons.push(`El plan no conserva una selección natural disponible para cerrar ${role}`);
        score -= 6;
      }
    }
  }

  let matchupWins = 0, matchupLosses = 0;
  for (const pick of projected) for (const enemy of enemyPicks) {
    const evidence = matchupEvidence(pick.ch, enemy.ch, champions);
    if (evidence.directWin) matchupWins++;
    if (evidence.directLoss) matchupLosses++;
  }
  score += matchupWins * 2.5 - matchupLosses * 3;
  if (matchupWins) reasons.push(`${matchupWins} matchup(s) favorables registrados`);
  if (matchupLosses) reasons.push(`${matchupLosses} matchup(s) desfavorables`);
  if (covered) reasons.push(`${covered}/5 roles ya cubiertos`);
  if (flexible) reasons.push(`${flexible} opción(es) flex para abrir`);

  return { ...comp, fit: Math.round(clamp(score)), score: Math.round(clamp(score)), reasons: unique(reasons), matchupWins, matchupLosses, flexible, lastPickRole, lastPickChampion, lastPickIsCounter };
}

/** Determine which remaining lane is most suitable to reserve for a final pick. */
export function chooseLastPickRole({ champions, availableNames, openRoles, enemyPicks = [], stats = {} }) {
  const results = (openRoles || []).map(role => {
    const candidates = (availableNames || []).filter(name => champData(champions, name).r.includes(role));
    const ranked = candidates.map(name => {
      const data = champData(champions, name);
      let score = 0, wins = 0, losses = 0, localWins = 0, localLosses = 0, indirect = 0;
      for (const enemy of enemyPicks) {
        const ev = matchupEvidence(name, enemy.ch, champions);
        if (ev.directWin) { score += enemy.role === role ? 18 : 8; wins++; }
        if (ev.directLoss) { score -= enemy.role === role ? 19 : 8; losses++; }
        if (ev.localWin) { score += enemy.role === role ? 9 : 4; localWins++; }
        if (ev.localLoss) { score -= enemy.role === role ? 8 : 4; localLosses++; }
        if (ev.indirectReasons.length) {
          indirect++;
          score += (enemy.role === role ? 4 : 2) * Math.min(2, ev.indirectReasons.length);
        }
      }
      const stat = stats[name];
      if (Number.isFinite(stat?.w)) score += clamp((stat.w - 50) * 0.25, -1, 1);
      return { name, score, wins, losses, localWins, localLosses, indirect };
    }).sort((a, b) => b.score - a.score || b.wins - a.wins || b.indirect - a.indirect);
    const best = ranked[0] || null;
    return {
      role, candidates: ranked, best, score: best?.score ?? -99,
      matchupWins: best?.wins || 0, matchupLosses: best?.losses || 0,
      indirectWins: best?.indirect || 0,
      type: best?.wins > best?.losses && best?.wins > 0 ? 'direct' : best?.localWins > best?.localLosses && best?.localWins > 0 ? 'local' : best?.indirect > 0 ? 'indirect' : 'role'
    };
  });
  const best = results.sort((a, b) =>
    b.matchupWins - a.matchupWins || b.indirectWins - a.indirectWins || b.score - a.score
  )[0] || null;
  if (!best || best.score <= 0) return null;
  if (best.matchupWins > best.matchupLosses && best.matchupWins > 0) return best;
  if (best.best?.localWins > best.best?.localLosses && best.best?.localWins > 0) return best;
  if (best.indirectWins > 0) return best;
  return null;
}
