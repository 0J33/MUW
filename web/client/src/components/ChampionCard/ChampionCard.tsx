import type { ChampionInstance } from '@muw/shared';
import { EFFECT_DESCRIPTIONS } from '../effects/effectDescriptions.js';
import { ABILITY_INK, ABILITY_LABEL, AREA_LABEL, abilitySummary, portraitUrl, score } from '../dossier/copy.js';
import { StarIcon } from '../icons/Icons.js';
import { KindTab } from '../dossier/KindTab.js';

export { portraitUrl };

// A fighter's stat screen: identity, score-style HP, stats, abilities with
// live cooldowns, and active effects. Every number appears exactly once.
export function ChampionCard({ champ, side, isLeader, sideLabel, className }: {
  champ: ChampionInstance;
  side: 'friend' | 'foe';
  isLeader?: boolean;
  sideLabel?: string;
  className?: string;
}) {
  const hpPct = Math.max(0, Math.min(1, champ.currentHP / champ.maxHP));
  const low = hpPct < 0.3;
  return (
    <article className={`panel p-3 ${className ?? ''}`}>
      <header className="flex items-start gap-3">
        <div
          className="relative w-[76px] h-[72px] shrink-0 flex items-center justify-center bg-screen"
          style={{ boxShadow: `inset 0 0 0 2px var(--${side})` }}
        >
          <img src={portraitUrl(champ.name)} alt="" className="sprite w-[57px] h-[54px] object-contain" />
          {isLeader && (
            <span className="absolute -top-2 -right-2 text-gold drop-shadow-[2px_2px_0_#000]" aria-label="Leader">
              <StarIcon size={18} />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="t-arcade text-[0.875rem] leading-[1.4] break-words">{champ.name}</h3>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <KindTab kind={champ.kind} />
            <span className="t-tag" style={{ color: `var(--${side})` }}>
              {sideLabel ?? (side === 'friend' ? 'Your team' : 'Enemy')}{isLeader ? ' · Leader' : ''}
            </span>
          </div>
        </div>
      </header>

      <div className="mt-3">
        <div className="flex items-baseline justify-between">
          <span className="t-tag text-fg-3">HP</span>
          <span className="t-score text-[0.625rem]" style={{ color: low ? 'var(--amber)' : 'var(--fg)' }}>{score(champ.currentHP)}/{score(champ.maxHP)}</span>
        </div>
        <div className="hpbar mt-1.5" data-low={low} style={{ ['--side' as string]: `var(--${side})` }}>
          <i style={{ transform: `scaleX(${hpPct})` }} />
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-x-2 gap-y-2">
        <Stat label="AP" value={`${champ.currentActionPoints}/${champ.maxActionPointsPerTurn}`} />
        <Stat label="Mana" value={champ.mana} />
        <Stat label="Speed" value={champ.speed} />
        <Stat label="Attack" value={champ.attackDamage} />
        <Stat label="Range" value={champ.attackRange} />
      </dl>

      <div className="rule mt-3 pt-2.5">
        <div className="t-tag text-fg-3 mb-1.5">Abilities</div>
        <ul className="space-y-2">
          {champ.abilities.map(a => (
            <li key={a.name}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="t-crt text-[1.3rem] text-fg leading-none">{a.name}</span>
                <span className="t-tag shrink-0" style={{ color: ABILITY_INK[a.kind] }}>{ABILITY_LABEL[a.kind]}</span>
              </div>
              <div className="t-crt text-[1.1rem] text-fg-2 leading-[1.05]">
                {abilitySummary(a)} · {AREA_LABEL[a.castArea] ?? a.castArea} · range {a.castRange}
              </div>
              <div className="t-crt text-[1.1rem] text-fg-3 leading-[1.05]">
                {a.manaCost} mana · {a.requiredActionPoints} AP · cooldown {a.baseCooldown}
                {a.currentCooldown > 0 && <span className="text-amber"> · {a.currentCooldown} left</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {champ.appliedEffects.length > 0 && (
        <div className="rule mt-3 pt-2.5">
          <div className="t-tag text-fg-3 mb-1.5">Effects</div>
          <ul className="space-y-1.5">
            {champ.appliedEffects.map((e, i) => {
              const desc = EFFECT_DESCRIPTIONS[e.name];
              const ink = e.type === 'BUFF' ? 'var(--heal)' : '#ff5a5a';
              return (
                <li key={`${e.name}-${i}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="t-crt text-[1.25rem] leading-none" style={{ color: ink }}>{desc?.name ?? e.name}</span>
                    <span className="t-crt text-[1.05rem] text-fg-3">{e.duration} {e.duration === 1 ? 'turn' : 'turns'}</span>
                  </div>
                  {desc && <p className="t-crt text-[1.05rem] text-fg-2 leading-[1.05]">{desc.description}</p>}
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
      <dt className="t-tag text-fg-3">{label}</dt>
      <dd className="t-score text-[0.75rem] text-fg mt-1">{value}</dd>
    </div>
  );
}
