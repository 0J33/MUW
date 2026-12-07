// User-facing labels shared by the draft, the match and the sheets, so the
// same fact is always worded the same way.

export const KIND_LABEL: Record<string, string> = { H: 'Hero', A: 'Anti-Hero', V: 'Villain' };

// File-tab colours per champion type. Blue and red are reserved for
// friend and foe, so type uses teal, plum and ochre instead.
export const KIND_TAB: Record<string, string> = { H: '#1f6f78', V: '#6b2a5c', A: '#8a5a12' };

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
  DMG: 'var(--foe)',
  HEL: 'var(--heal)',
  CC: 'var(--cc)',
};

export function abilitySummary(a: { kind: string; damageAmount: number; healAmount: number; effectName: string | null; effectDuration: number }): string {
  if (a.kind === 'DMG') return `${a.damageAmount} damage`;
  if (a.kind === 'HEL') return `${a.healAmount} healing`;
  return `${a.effectName ?? 'Effect'} · ${a.effectDuration} turns`;
}

export function portraitUrl(name: string, alt = false): string {
  // Original assets are "Captain America.png" and "Captain America 2.png".
  return `/assets/${name}${alt ? ' 2' : ''}.png`;
}
