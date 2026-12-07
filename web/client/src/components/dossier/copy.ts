// User-facing labels shared by the draft, the match and the sheets, so the
// same fact is always worded the same way.

export const KIND_LABEL: Record<string, string> = { H: 'Hero', A: 'Anti-Hero', V: 'Villain' };

// Type-tag colours. Blue and red belong to P1 and P2, so type uses
// arcade cyan, magenta and lime instead.
export const KIND_TAB: Record<string, string> = { H: '#38d6e8', V: '#e85ac8', A: '#a6e04a' };

export const ABILITY_LABEL: Record<string, string> = { DMG: 'Damage', HEL: 'Heal', CC: 'Control' };

export const AREA_LABEL: Record<string, string> = {
  SINGLETARGET: 'Single target',
  TEAMTARGET: 'Whole team',
  DIRECTIONAL: 'Directional',
  SELFTARGET: 'Self',
  SURROUND: 'Surrounding',
};

// Ink for an ability's kind: red harms, green heals, violet controls.
export const ABILITY_INK: Record<string, string> = {
  DMG: '#ff5a5a',
  HEL: 'var(--heal)',
  CC: 'var(--cc)',
};

export function abilitySummary(a: { kind: string; damageAmount: number; healAmount: number; effectName: string | null; effectDuration: number }): string {
  if (a.kind === 'DMG') return `${a.damageAmount} damage`;
  if (a.kind === 'HEL') return `${a.healAmount} healing`;
  return `${a.effectName ?? 'Effect'} · ${a.effectDuration} turns`;
}

// Score-counter digits: HP reads like an arcade readout (0950).
export function score(n: number, width = 4): string {
  return String(Math.max(0, Math.round(n))).padStart(width, '0');
}

export function portraitUrl(name: string, alt = false): string {
  // Original assets are "Captain America.png" and "Captain America 2.png".
  return `/assets/${name}${alt ? ' 2' : ''}.png`;
}
