import type { ChampionInstance } from '@muw/shared';
import { EFFECT_DESCRIPTIONS } from '../effects/effectDescriptions.js';
import { ABILITY_INK, ABILITY_LABEL, AREA_LABEL, abilitySummary, portraitUrl } from '../dossier/copy.js';
import { StarIcon } from '../icons/Icons.js';
import { KindTab } from '../dossier/KindTab.js';

export { portraitUrl };

// The personnel file for a champion in a match: identity, vitals, typed
// stats, abilities with live cooldowns, and active effects. Every number
// appears exactly once.
export function ChampionCard({ champ, side, isLeader, className }: {
  champ: ChampionInstance;
  side: 'friend' | 'foe';
  isLeader?: boolean;
  className?: string;
}) {
  const hpPct = Math.max(0, Math.min(1, champ.currentHP / champ.maxHP));
  return (
    <article className={`paper on-paper p-3 ${className ?? ''}`}>
      <header className="flex items-start gap-3">
        <div
          className="relative w-16 h-16 shrink-0 rounded-[3px] flex items-center justify-center"
          style={{ background: 'var(--map)', boxShadow: `inset 0 0 0 2px var(--${side})` }}
        >
          <img src={portraitUrl(champ.name)} alt="" className="sprite w-[78%] h-[78%] object-contain" />
          {isLeader && (
            <span className="absolute -top-1.5 -right-1.5 text-gold drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]" aria-label="Leader">
              <StarIcon size={18} />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="t-stencil text-[1.6rem] truncate">{champ.name}</h3>
          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
            <KindTab kind={champ.kind} />
            <span className="t-label" style={{ color: `var(--${side})` }}>
              {side === 'friend' ? 'Blue force' : 'Red force'}{isLeader ? ' · Leader' : ''}
            </span>
          </div>
        </div>
      </header>

      <div className="mt-3">
        <div className="flex items-baseline justify-between">
          <span className="t-label text-ink-3">Health</span>
          <span className="t-typed text-sm font-bold">{champ.currentHP} / {champ.maxHP}</span>
        </div>
        <div className="mt-1 h-2 rounded-[1px] bg-ink/15 overflow-hidden">
          <div
            className="h-full origin-left"
            style={{
              transform: `scaleX(${hpPct})`,
              background: hpPct < 0.3 ? 'var(--foe)' : 'var(--ink)',
              transition: 'transform 320ms var(--ease-out)',
            }}
          />
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-x-2 gap-y-2">
        <Stat label="Actions" value={`${champ.currentActionPoints}/${champ.maxActionPointsPerTurn}`} />
        <Stat label="Mana" value={champ.mana} />
        <Stat label="Speed" value={champ.speed} />
        <Stat label="Attack" value={champ.attackDamage} />
        <Stat label="Range" value={champ.attackRange} />
      </dl>

      <div className="rule mt-3 pt-2">
        <div className="t-label text-ink-3 mb-1">Abilities</div>
        <ul className="space-y-2">
          {champ.abilities.map(a => (
            <li key={a.name}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-ui font-bold text-[0.875rem] leading-tight truncate">{a.name}</span>
                <span className="t-label shrink-0" style={{ color: ABILITY_INK[a.kind] }}>{ABILITY_LABEL[a.kind]}</span>
              </div>
              <div className="t-typed text-[0.78rem] text-ink-2 leading-snug">
                {abilitySummary(a)} · {AREA_LABEL[a.castArea] ?? a.castArea} · range {a.castRange}
              </div>
              <div className="t-typed text-[0.78rem] text-ink-3 leading-snug">
                {a.manaCost} mana · {a.requiredActionPoints} AP · cooldown {a.baseCooldown}
                {a.currentCooldown > 0 && <span className="text-foe font-bold"> · {a.currentCooldown} left</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {champ.appliedEffects.length > 0 && (
        <div className="rule mt-3 pt-2">
          <div className="t-label text-ink-3 mb-1">Effects</div>
          <ul className="space-y-1.5">
            {champ.appliedEffects.map((e, i) => {
              const desc = EFFECT_DESCRIPTIONS[e.name];
              const ink = e.type === 'BUFF' ? 'var(--heal)' : 'var(--foe)';
              return (
                <li key={`${e.name}-${i}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-ui font-bold text-[0.8125rem]" style={{ color: ink }}>
                      {desc?.name ?? e.name}
                    </span>
                    <span className="t-typed text-[0.75rem] text-ink-3">{e.duration} {e.duration === 1 ? 'turn' : 'turns'}</span>
                  </div>
                  {desc && <p className="t-typed text-[0.75rem] text-ink-2 leading-snug">{desc.description}</p>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <dt className="t-label text-ink-3 text-[0.625rem]">{label}</dt>
      <dd className="t-num text-[1.35rem] text-ink">{value}</dd>
    </div>
  );
}
