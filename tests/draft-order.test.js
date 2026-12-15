import test from 'node:test';
import assert from 'node:assert/strict';
import { DRAFT_PHASES, STEPS } from '../public/js/data.js';
import { DRAFT_ORDER_VERSION, migrateLegacyGame, flushPendingSecondPhaseBans } from '../public/js/draft-order.js';
import { detectPickMode } from '../public/js/recommendations.js';

const sides = (steps, type) => steps.filter(step => step.t === type).map(step => step.s).join('');

test('el draft competitivo se divide en las cuatro fases oficiales', () => {
  assert.deepEqual(DRAFT_PHASES.map(phase => phase.id), ['ban-first','pick-first','ban-second','pick-final']);
  assert.deepEqual(DRAFT_PHASES.map(phase => phase.sequence), ['brbrbr','brrbbr','rbrb','rbbr']);
  assert.equal(STEPS.length, 20);
  assert.equal(STEPS.filter(step => step.t === 'ban').length, 10);
  assert.equal(STEPS.filter(step => step.t === 'pick').length, 10);
});

test('cada fase termina con el número correcto de bans y picks por lado', () => {
  const phaseCounts = DRAFT_PHASES.map(phase => {
    const counts = { b: 0, r: 0 };
    for (const side of phase.sequence) counts[side]++;
    return counts;
  });
  assert.deepEqual(phaseCounts, [
    { b: 3, r: 3 },
    { b: 3, r: 3 },
    { b: 2, r: 2 },
    { b: 2, r: 2 }
  ]);
  assert.equal(sides(STEPS, 'pick'), 'brrbbrrbbr');
});

test('First Pick y Last Pick se activan en los primeros y últimos turnos reales', () => {
  const picks = STEPS.filter(step => step.t === 'pick');
  assert.equal(picks[0].s, 'b');
  assert.equal(picks[9].s, 'r');
  assert.equal(detectPickMode({ teamSide: 'b', turnSide: picks[0].s, pickIndex: 0 }), 'first');
  assert.equal(detectPickMode({ teamSide: 'r', turnSide: picks[9].s, pickIndex: 9 }), 'last');
  assert.equal(detectPickMode({ teamSide: 'b', turnSide: 'b', pickIndex: 1 }), 'balanced');
});

test('migra un draft antiguo completo al nuevo orden sin perder bans ni picks', () => {
  const legacyBanOrder = 'brbrbrbrbr';
  const legacyPickOrder = 'brrbbrrbbr';
  const bans = [...legacyBanOrder].map((side, index) => ({ t: 'ban', s: side, ch: `Ban${index}` }));
  const picks = [...legacyPickOrder].map((side, index) => ({ t: 'pick', s: side, ch: `Pick${index}`, role: ['B','J','M','A','S'][index % 5] }));
  const migrated = migrateLegacyGame({ blue: 'A', acts: [...bans, ...picks], win: null });
  assert.equal(migrated.migratedFromLegacyOrder, true);
  assert.equal(migrated.acts.length, 20);
  assert.deepEqual(migrated.acts.map(action => `${action.t}:${action.s}`), STEPS.map(step => `${step.t}:${step.s}`));
  assert.equal(migrated.pendingSecondPhaseBans.length, 0);
});

test('migra bans de fase 2 pendientes y los inserta al completar seis primeros picks', () => {
  const legacyBanOrder = 'brbrbrbrbr';
  const legacyPickOrder = 'brrbb';
  const bans = [...legacyBanOrder].map((side, index) => ({ t: 'ban', s: side, ch: `Ban${index}` }));
  const picks = [...legacyPickOrder].map((side, index) => ({ t: 'pick', s: side, ch: `Pick${index}`, role: ['B','J','M','A','S'][index % 5] }));
  const migrated = migrateLegacyGame({ blue: 'A', acts: [...bans, ...picks], win: null });
  assert.equal(migrated.acts.length, 11);
  assert.equal(migrated.pendingSecondPhaseBans.length, 4);
  migrated.acts.push({ t:'pick', s:'r', ch:'Pick5', role:'S' });
  const restored = flushPendingSecondPhaseBans(migrated);
  assert.equal(restored.length, 4);
  assert.equal(migrated.pendingSecondPhaseBans.length, 0);
  assert.equal(migrated.acts.length, 16);
  assert.deepEqual(migrated.acts.slice(12,16).map(action => action.s).join(''), 'rbrb');
  assert.equal(DRAFT_ORDER_VERSION, 2);
});
