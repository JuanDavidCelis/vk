const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const unique = values => [...new Set(values)];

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
  return {
    directWin: (candidate.c || []).includes(enemyName),
    directLoss: (enemy.c || []).includes(candidateName),
    antiAutoAttack: (candidate.t || []).includes('antiaa') && (enemy.t || []).includes('aa'),
    antiTank: (candidate.t || []).includes('antitank') && (enemy.t || []).includes('tank')
  };
}

function currentTagCounts(picks, champions) {
  const counts = Object.create(null);
  for (const pick of picks || []) {
    for (const tag of champData(champions, pick.ch).t || []) counts[tag] = (counts[tag] || 0) + 1;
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
  const tags = candidate.t || [];
  const teamTags = currentTagCounts(myPicks, champions);
  const reasons = [];
  const labels = [];
  let score = 50;
  let directWins = 0;
  let directLosses = 0;
  let softCounters = 0;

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
      reasons.push(sameLane ? `Riesgo: ${enemy.ch} tiene ventaja` : `${enemy.ch} puede castigar este pick`);
    }
    if (evidence.antiAutoAttack || evidence.antiTank) {
      softCounters++;
      score += sameLane ? 4 : 2;
      reasons.push(evidence.antiAutoAttack ? `Respuesta de composición contra básicos de ${enemy.ch}` : `Herramienta contra frontline de ${enemy.ch}`);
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
  if (softCounters > 0) labels.push('RESPUESTA DE COMP');
  if ((candidate.r || []).length > 1) labels.push('FLEX');
  if (stat?.w >= 53) labels.push('WR LOCAL');
  if (directLosses > directWins) labels.push('RIESGO DE MATCHUP');

  const confidence = directWins + directLosses > 0 ? 'matchup registrado' : softCounters > 0 ? 'lectura de composición' : 'sin matchup directo en catálogo';
  return {
    n: name, r: role, s: Math.round(clamp(score)), natural,
    directWins, directLosses, softCounters,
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
  champions, availableNames, ownPicks = [], enemyHistoryPicks = [],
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

    const threatens = projected.filter(p => (data.c || []).includes(p.ch));
    if (threatens.length) {
      score += Math.min(30, threatens.length * 9);
      reasons.push(`Amenaza directa a ${threatens.map(p => p.ch).slice(0, 3).join(', ')}`);
    }
    const compThreatCount = compThreats.filter(p => (data.c || []).includes(p.ch)).length;
    if (compThreatCount) {
      score += Math.min(12, compThreatCount * 2);
      reasons.push('Puede castigar opciones de la composición objetivo');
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
        let wins = 0, losses = 0, matchupScore = 0;
        for (const enemy of enemyPicks) {
          const evidence = matchupEvidence(name, enemy.ch, champions);
          if (evidence.directWin) { wins++; matchupScore += enemy.role === role ? 18 : 8; }
          if (evidence.directLoss) { losses++; matchupScore -= enemy.role === role ? 19 : 8; }
        }
        return { name, wins, losses, matchupScore };
      }).sort((a, b) => b.matchupScore - a.matchupScore || b.wins - a.wins);
      const lastOption = scoredLaneCandidates[0];
      if (lastOption) {
        lastPickRole = role;
        lastPickChampion = lastOption.name;
        lastPickIsCounter = lastOption.wins > lastOption.losses && lastOption.wins > 0;
        score += clamp(lastOption.matchupScore / 3, -8, 12);
        if (lastOption.wins > lastOption.losses && lastOption.wins > 0) {
          reasons.push(`${lastOption.name} disponible para Last Pick en ${role}: ${lastOption.wins} counter(s) directo(s)`);
        } else if (!lastOption.wins && !lastOption.losses) {
          reasons.push(`Mantiene opciones naturales para cerrar ${role}; sin counter directo registrado`);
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
      let score = 0, wins = 0, losses = 0;
      for (const enemy of enemyPicks) {
        const ev = matchupEvidence(name, enemy.ch, champions);
        if (ev.directWin) { score += enemy.role === role ? 18 : 8; wins++; }
        if (ev.directLoss) { score -= enemy.role === role ? 19 : 8; losses++; }
      }
      const stat = stats[name];
      if (Number.isFinite(stat?.w)) score += clamp((stat.w - 50) * 0.25, -1, 1);
      return { name, score, wins, losses };
    }).sort((a, b) => b.score - a.score);
    const matchupWins = ranked[0]?.wins || 0;
    const matchupLosses = ranked[0]?.losses || 0;
    return { role, candidates: ranked, best: ranked[0] || null, score: ranked[0]?.score ?? -99, matchupWins, matchupLosses };
  });
  const best = results.sort((a, b) => b.matchupWins - a.matchupWins || b.score - a.score)[0] || null;
  return best?.matchupWins > (best?.matchupLosses || 0) && best?.score > 0 ? best : null;
}
