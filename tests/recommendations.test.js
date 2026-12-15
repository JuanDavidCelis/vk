import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPickMode, matchupEvidence, rankPickCandidates, rankBanCandidates, scoreComposition, chooseLastPickRole } from '../public/js/recommendations.js';

const champions = {
  Counter: { n: 'Counter', r: ['M'], t: ['ap', 'tank', 'engage'], c: ['EnemyMage'] },
  EnemyMage: { n: 'EnemyMage', r: ['M'], t: ['ap', 'poke'], c: [] },
  Flex: { n: 'Flex', r: ['B', 'M'], t: ['ad', 'dive'], c: [] },
  Enchanter: { n: 'Enchanter', r: ['S'], t: ['peel', 'disengage'], c: [] },
  Threat: { n: 'Threat', r: ['J'], t: ['ad', 'dive'], c: ['Counter', 'Flex'] },
  AntiAhri: { n: 'AntiAhri', r: ['M'], t: ['ap', 'pick'], c: ['EnemyMage'] }
};

test('detectPickMode solo activa first y last pick en el turno correcto', () => {
  assert.equal(detectPickMode({ teamSide: 'b', turnSide: 'b', pickIndex: 0 }), 'first');
  assert.equal(detectPickMode({ teamSide: 'r', turnSide: 'r', pickIndex: 9 }), 'last');
  assert.equal(detectPickMode({ teamSide: 'b', turnSide: 'b', pickIndex: 1 }), 'balanced');
  assert.equal(detectPickMode({ teamSide: 'r', turnSide: 'r', pickIndex: 8 }), 'balanced');
  assert.equal(detectPickMode({ teamSide: 'b', turnSide: 'r', pickIndex: 0 }), 'balanced');
});

test('separa matchup directo de señales de composición', () => {
  assert.equal(matchupEvidence('Counter', 'EnemyMage', champions).directWin, true);
  assert.equal(matchupEvidence('Counter', 'EnemyMage', champions).directLoss, false);
  assert.equal(matchupEvidence('Flex', 'EnemyMage', champions).directWin, false);
});

test('rankPickCandidates prioriza counter directo y respeta roles disponibles', () => {
  const result = rankPickCandidates({
    champions, availableNames: ['Counter', 'Flex', 'Enchanter'],
    myPicks: [{ ch: 'Enchanter', role: 'S' }], enemyPicks: [{ ch: 'EnemyMage', role: 'M' }],
    getRoles: name => ({ Counter: ['M'], Flex: ['B', 'M'], Enchanter: ['S'] })[name],
    stats: { Flex: { w: 53 } }, mode: 'last', limit: 3
  });
  assert.equal(result.length, 3);
  assert.equal(result[0].n, 'Counter');
  assert.ok(result[0].labels.includes('COUNTER DIRECTO'));
});

test('rankBanCandidates prioriza confort rival y amenazas a nuestro draft', () => {
  const result = rankBanCandidates({
    champions, availableNames: ['Threat', 'Flex', 'Enchanter'],
    ownPicks: [{ ch: 'Counter', role: 'M' }], enemyHistoryPicks: ['Threat', 'Threat'],
    stats: { Flex: { w: 54, b: 22 } }, limit: 3
  });
  assert.equal(result[0].n, 'Threat');
  assert.ok(result[0].reasons.some(reason => reason.includes('Pick habitual')));
});

test('scoreComposition returns a bounded score and coverage reasons', () => {
  const result = scoreComposition({ name: 'test', roles: { B: ['Flex'], J: ['Threat'], M: ['Counter'], A: [], S: ['Enchanter'] } }, {
    champions, myPicks: [{ ch: 'Enchanter', role: 'S' }], enemyPicks: [{ ch: 'EnemyMage', role: 'M' }],
    availableNames: ['Flex', 'Threat', 'Counter'], mode: 'first'
  });
  assert.ok(result.score >= 0 && result.score <= 100);
  assert.ok(result.reasons.includes('1/5 roles ya cubiertos'));
});



test('scoreComposition recompensa una opción de Last Pick con counter registrado', () => {
  const comp = { name: 'Last pick plan', roles: { B: ['Flex'], J: ['Threat'], M: ['AntiAhri'], A: ['Flex'], S: ['Enchanter'] } };
  const result = scoreComposition(comp, {
    champions,
    myPicks: [
      { ch: 'Flex', role: 'B' },
      { ch: 'Threat', role: 'J' },
      { ch: 'Flex', role: 'A' },
      { ch: 'Enchanter', role: 'S' }
    ],
    enemyPicks: [{ ch: 'EnemyMage', role: 'M' }],
    availableNames: ['AntiAhri'],
    mode: 'last'
  });
  assert.ok(result.reasons.some(reason => reason.includes('Last Pick')));
});

test('chooseLastPickRole no inventa una respuesta si faltan datos de matchup y arquetipo', () => {
  const noEvidence = {
    NeutralBaron: { n: 'NeutralBaron', r: ['B'], t: [], officialCounters: [], officialCounteredBy: [], legacyCounters: [] },
    NeutralEnemy: { n: 'NeutralEnemy', r: ['M'], t: [], officialCounters: [], officialCounteredBy: [], legacyCounters: [] }
  };
  const result = chooseLastPickRole({
    champions: noEvidence, availableNames: ['NeutralBaron'], openRoles: ['B'], enemyPicks: [{ ch: 'NeutralEnemy', role: 'M' }]
  });
  assert.equal(result, null);
});

test('chooseLastPickRole surfaces the lane with the strongest direct counter', () => {
  const result = chooseLastPickRole({
    champions, availableNames: ['Counter', 'Flex', 'Threat'], openRoles: ['M', 'B'],
    enemyPicks: [{ ch: 'EnemyMage', role: 'M' }]
  });
  assert.equal(result.role, 'M');
});

import { ROSTER, DATA, PROFILE } from '../public/js/data.js';
import { rankCounterResponses } from '../public/js/recommendations.js';

test('los 143 campeones del roster tienen al menos una respuesta de counter directa, local o indirecta', () => {
  const fullRoster = {};
  for (const line of ROSTER.split('\n')) {
    const [name, roles] = line.split('|');
    if (!name) continue;
    fullRoster[name] = {
      n: name, r: roles.split(''), t: [], c: [], legacyCounters: [],
      officialCounters: [], officialCounteredBy: [], counterProfile: null
    };
  }
  for (const line of DATA.split('\n')) {
    const [name, roles, tags, counters] = line.split('|');
    if (!fullRoster[name]) continue;
    fullRoster[name].t = tags ? tags.split(',') : [];
    fullRoster[name].legacyCounters = counters ? counters.split(',') : [];
  }
  for (const [name, tags] of Object.entries(PROFILE)) {
    if (fullRoster[name]) fullRoster[name].t = [...new Set([...fullRoster[name].t, ...tags])];
  }

  const names = Object.keys(fullRoster);
  assert.equal(names.length, 143);
  const uncovered = [];
  for (const enemyName of names) {
    const role = fullRoster[enemyName].r[0];
    const response = rankCounterResponses({
      enemyName, targetRole: role, champions: fullRoster,
      availableNames: names.filter(name => name !== enemyName),
      getRoles: name => fullRoster[name].r, limit: 6
    });
    const evidenceCount = response.direct.length + response.local.length + response.indirect.length;
    if (!evidenceCount) uncovered.push(enemyName);
  }
  assert.deepEqual(uncovered, [], `Campeones sin counter directo/local/indirecto: ${uncovered.join(', ')}`);
});

test('clasifica por separado fuente oficial, referencia interna e inferencia indirecta', () => {
  const sample = {
    Enemy: { n: 'Enemy', r: ['M'], t: ['poke', 'scale'], officialCounters: [], officialCounteredBy: [], legacyCounters: [] },
    Official: { n: 'Official', r: ['M'], t: [], officialCounters: ['Enemy'], officialCounteredBy: [], legacyCounters: [] },
    Local: { n: 'Local', r: ['M'], t: [], officialCounters: [], officialCounteredBy: [], legacyCounters: ['Enemy'] },
    Indirect: { n: 'Indirect', r: ['M'], t: ['engage', 'dive'], officialCounters: [], officialCounteredBy: [], legacyCounters: [] },
    RoleOnly: { n: 'RoleOnly', r: ['M'], t: [], officialCounters: [], officialCounteredBy: [], legacyCounters: [] }
  };
  const result = rankCounterResponses({
    enemyName: 'Enemy', targetRole: 'M', champions: sample,
    availableNames: ['Official', 'Local', 'Indirect', 'RoleOnly'],
    getRoles: name => sample[name].r, limit: 5
  });
  assert.ok(result.direct.some(item => item.n === 'Official'));
  assert.ok(result.local.some(item => item.n === 'Local'));
  assert.ok(result.indirect.some(item => item.n === 'Indirect'));
  assert.ok(result.roleFallback.some(item => item.n === 'RoleOnly'));
});

test('rankBanCandidates ajusta la segunda fase a los picks y arquetipo ya revelados por el rival', () => {
  const phaseTwoChampions = {
    EnemyJungle: { n: 'EnemyJungle', r: ['J'], t: ['engage', 'dive'], officialCounters: [], officialCounteredBy: [], legacyCounters: [] },
    EngageTop: { n: 'EngageTop', r: ['B'], t: ['engage', 'dive'], officialCounters: [], officialCounteredBy: [], legacyCounters: [] },
    ScalingADC: { n: 'ScalingADC', r: ['A'], t: ['scale', 'aa'], officialCounters: [], officialCounteredBy: [], legacyCounters: [] }
  };
  const result = rankBanCandidates({
    champions: phaseTwoChampions,
    availableNames: ['EngageTop', 'ScalingADC'],
    ownPicks: [],
    enemyPicks: [{ ch: 'EnemyJungle', role: 'J' }],
    phase: 'ban-second',
    limit: 2
  });
  assert.equal(result[0].n, 'EngageTop');
  assert.ok(result[0].reasons.some(reason => reason.includes('estilo que el rival ya reveló')));
  assert.ok(result[0].reasons.some(reason => reason.includes('posición libre')));
});
