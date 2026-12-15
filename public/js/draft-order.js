import { STEPS } from './data.js';

export const DRAFT_ORDER_VERSION = 2;

const consumeSidePattern = (queues, pattern, output) => {
  for (const side of pattern) {
    const next = queues[side]?.shift();
    if (!next) break;
    output.push(next);
  }
};

/**
 * Converts the previous all-bans-first sequence into the staged competitive
 * order. Existing per-side action order is preserved. Bans that belonged to
 * phase 2 are queued if the old draft had not yet reached its first six picks.
 */
export function migrateLegacyGame(game) {
  const actions = Array.isArray(game?.acts) ? game.acts : [];
  if (!actions.length) return { ...game, acts: actions, pendingSecondPhaseBans: [] };

  const firstPickIndex = actions.findIndex(action => action?.t === 'pick');
  const lastBanIndex = actions.reduce((last, action, index) => action?.t === 'ban' ? index : last, -1);
  // The caller only invokes migration for states without orderVersion=2.
  // The previous release allowed up to ten consecutive bans before any pick.
  const legacyAllBansFirst = firstPickIndex >= 0
    ? lastBanIndex < firstPickIndex
    : actions.length > 6 && actions.every(action => action?.t === 'ban');

  if (!legacyAllBansFirst) {
    return {
      ...game,
      acts: actions,
      pendingSecondPhaseBans: Array.isArray(game.pendingSecondPhaseBans) ? game.pendingSecondPhaseBans : []
    };
  }

  const banQueues = { b: [], r: [] };
  const pickQueues = { b: [], r: [] };
  for (const action of actions) {
    if (!action || !['b', 'r'].includes(action.s)) continue;
    if (action.t === 'ban') banQueues[action.s].push(action);
    if (action.t === 'pick') pickQueues[action.s].push(action);
  }

  const migrated = [];
  consumeSidePattern(banQueues, 'brbrbr', migrated);
  consumeSidePattern(pickQueues, 'brrbbr', migrated);

  const pendingSecondPhaseBans = [];
  for (const side of 'rbrb') {
    const next = banQueues[side].shift();
    if (next) pendingSecondPhaseBans.push(next);
  }

  // When the old draft had already completed the first three picks per side,
  // its later bans can be placed in phase 2 immediately, before final picks.
  const firstPhasePicks = migrated.filter(action => action.t === 'pick').length;
  if (firstPhasePicks >= 6) {
    migrated.push(...pendingSecondPhaseBans.splice(0));
    consumeSidePattern(pickQueues, 'rbbr', migrated);
  }

  return {
    ...game,
    acts: migrated,
    pendingSecondPhaseBans,
    migratedFromLegacyOrder: true
  };
}

/**
 * Restores already-recorded legacy phase-2 bans as soon as the first six picks
 * are complete and their side matches the next official ban turn.
 */
export function flushPendingSecondPhaseBans(game) {
  if (!game || (game.acts || []).filter(action => action.t === 'pick').length < 6) return [];
  const pending = Array.isArray(game.pendingSecondPhaseBans) ? game.pendingSecondPhaseBans : [];
  const appended = [];

  while (pending.length) {
    const nextStep = STEPS[game.acts.length];
    if (!nextStep || nextStep.t !== 'ban') break;
    const pendingIndex = pending.findIndex(action => action.s === nextStep.s);
    if (pendingIndex < 0) break;

    const [action] = pending.splice(pendingIndex, 1);
    if (!(game.acts || []).some(existing => existing.ch === action.ch)) {
      game.acts.push(action);
      appended.push(action);
    }
  }

  game.pendingSecondPhaseBans = pending;
  return appended;
}
