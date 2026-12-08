/**
 * Game scoring rules, shared by the browser (lib/progress.ts) and the REST API,
 * so the server never trusts XP or stars sent by the client.
 */

export const XP_PER_LEVEL = 100;
export const XP_PER_CORRECT = 20;
export const XP_COMPLETE_BONUS = 30;
export const XP_PERFECT_BONUS = 20;

export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const xpInLevel = (xp: number) => xp % XP_PER_LEVEL;

export function starsFor(correct: number, total: number) {
  const ratio = correct / total;
  if (ratio === 1) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

export function xpFor(correct: number, total: number) {
  return correct * XP_PER_CORRECT + XP_COMPLETE_BONUS + (correct === total ? XP_PERFECT_BONUS : 0);
}
