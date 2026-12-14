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

test('chooseLastPickRole no inventa un counter si no hay matchup explícito', () => {
  const result = chooseLastPickRole({
    champions, availableNames: ['Flex', 'Enchanter'], openRoles: ['B', 'S'], enemyPicks: [{ ch: 'EnemyMage', role: 'M' }]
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
