import { useEffect, useState } from 'react';
import { parseAbilities, parseChampions, type AbilityTemplate, type ChampionTemplate, TEAM_SIZE } from '@muw/shared';
import { CloseIcon, InfoIcon, StarIcon } from '../icons/Icons.js';
import { LEADER_POWERS } from '../leader/leaderPowers.js';
import { ABILITY_INK, ABILITY_LABEL, AREA_LABEL, KIND_LABEL, abilitySummary, portraitUrl } from '../dossier/copy.js';
import { Sheet } from '../ui/Sheet.js';
import { KindTab } from '../dossier/KindTab.js';

let cachedC: ChampionTemplate[] | null = null;
let cachedA: AbilityTemplate[] | null = null;

export async function loadChampionTemplates(): Promise<ChampionTemplate[]> {
  if (cachedC) return cachedC;
  const csv = await fetch('/assets/Champions.csv').then(r => r.text());
  cachedC = parseChampions(csv);
  return cachedC;
}
async function loadAbilityTemplates(): Promise<AbilityTemplate[]> {
  if (cachedA) return cachedA;
  const csv = await fetch('/assets/Abilities.csv').then(r => r.text());
  cachedA = parseAbilities(csv);
  return cachedA;
}

export interface TeamSelectProps {
  myPicks: string[];
  myLeader: string | null;
  opponentPicks: string[];
  locked: boolean;
  onPick: (name: string) => void;
  onUnpick: (name: string) => void;
  onSetLeader: (name: string) => void;
}

// The roster as a drawer of personnel files. Tap a file to add it to the
// squad, tap a squad file again to make it leader, ✕ to remove. The open
// file (right column on desktop, a sheet on phones) shows everything about
// the champion, so nothing depends on hover.
export function TeamSelect(props: TeamSelectProps) {
  const [roster, setRoster] = useState<ChampionTemplate[]>([]);
  const [abilities, setAbilities] = useState<AbilityTemplate[]>([]);
  const [focus, setFocus] = useState<string | null>(null);
  const [sheetFor, setSheetFor] = useState<string | null>(null);
  useEffect(() => { void loadChampionTemplates().then(setRoster); }, []);
  useEffect(() => { void loadAbilityTemplates().then(setAbilities); }, []);
  const taken = new Set(props.opponentPicks);
  const mine = new Set(props.myPicks);
  const full = mine.size >= TEAM_SIZE;

  const preview = roster.find(c => c.name === focus)
    ?? roster.find(c => mine.has(c.name))
    ?? roster[0]
    ?? null;
  const sheetChamp = roster.find(c => c.name === sheetFor) ?? null;

  function openFile(name: string) {
    setFocus(name);
    if (!window.matchMedia('(min-width: 768px)').matches) setSheetFor(name);
  }

  return (
    <div className="h-full grid md:grid-cols-[minmax(0,1fr)_320px] lg:grid-cols-[minmax(0,1fr)_340px] gap-4">
      <div className="min-h-0 overflow-y-auto sheet-scroll pb-3 pr-1">
        <p className="t-typed text-[0.8rem] text-chalk-2 mb-3">
          Pick {TEAM_SIZE}. Tap a squad member again to make them leader. Cross-type hits (Hero, Villain, Anti-Hero) deal +50%.
        </p>
        <ul className="grid gap-2 sm:gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(124px, 30%), 1fr))' }}>
          {roster.map(c => {
            const isMine = mine.has(c.name);
            const isTaken = taken.has(c.name);
            const isLeader = props.myLeader === c.name;
            const blocked = props.locked || isTaken || (!isMine && full);
            const activate = () => {
              setFocus(c.name);
              if (props.locked) return;
              if (isMine) props.onSetLeader(c.name);
              else if (!isTaken && !full) props.onPick(c.name);
            };
            return (
              <li key={c.name} className="relative">
                <div
                  role="button"
                  tabIndex={blocked && !isMine ? -1 : 0}
                  aria-disabled={blocked && !isMine}
                  aria-pressed={isMine}
                  aria-label={`${c.name}, ${KIND_LABEL[c.kind]}${isMine ? ', in squad' : ''}${isLeader ? ', leader' : ''}${isTaken ? ', taken' : ''}`}
                  className={`${isMine ? 'manila' : 'paper'} block p-1.5 sm:p-2 cursor-pointer transition-[transform,opacity] duration-150 active:scale-[0.97] ${blocked && !isMine ? 'opacity-45 cursor-not-allowed' : ''}`}
                  style={{
                    transitionTimingFunction: 'var(--ease-out)',
                    outline: preview?.name === c.name ? '2px solid var(--chalk)' : undefined,
                    outlineOffset: 2,
                  }}
                  onClick={() => { if (!(blocked && !isMine)) activate(); else setFocus(c.name); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!(blocked && !isMine)) activate(); } }}
                  onContextMenu={(e) => { e.preventDefault(); if (isMine && !props.locked) props.onUnpick(c.name); }}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') setFocus(c.name); }}
                  onFocus={() => { setFocus(c.name); }}
                >
                  <div className="t-label text-[0.6rem] px-0.5 h-5 pr-7 flex items-center truncate" style={{ color: isMine ? 'var(--manila-ink)' : 'var(--ink-3)' }}>
                    <KindTab kind={c.kind} />{isLeader && <span className="ml-1.5 text-manila-ink">Leader</span>}
                  </div>
                  <div className="relative aspect-square mt-1 rounded-[2px] flex items-center justify-center" style={{ background: 'var(--map)' }}>
                    <img src={portraitUrl(c.name)} alt="" className="sprite w-[72%] h-[72%] object-contain" />
                    {isLeader && <span className="absolute -top-1 -left-1 text-gold drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]"><StarIcon size={20} /></span>}
                    {isTaken && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="stamp text-[0.95rem] bg-paper/70">Taken</span>
                      </span>
                    )}
                  </div>
                  <div className={`font-ui font-bold text-[0.8rem] sm:text-[0.875rem] leading-tight mt-1.5 px-0.5 truncate h-8 flex items-center ${isMine && !props.locked ? 'pr-8' : ''}`}>{c.name}</div>
                </div>
                <button
                  type="button"
                  className="absolute right-0.5 top-0.5 w-8 h-8 flex items-center justify-center rounded-full text-ink-2 active:scale-[0.92] transition-transform"
                  onClick={() => { openFile(c.name); }}
                  aria-label={`Open ${c.name}'s file`}
                >
                  <InfoIcon size={16} />
                </button>
                {isMine && !props.locked && (
                  <button
                    type="button"
                    aria-label={`Remove ${c.name}`}
                    className="absolute right-1 bottom-1 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-ink text-paper active:scale-[0.92] transition-transform"
                    onClick={(e) => { e.stopPropagation(); props.onUnpick(c.name); }}
                  >
                    <CloseIcon size={14} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="hidden md:block min-h-0 overflow-y-auto sheet-scroll pb-3">
        {preview && <TemplateFile c={preview} abilities={abilities} />}
      </div>

      <Sheet open={!!sheetChamp} onClose={() => { setSheetFor(null); }} title="Champion file">
        {sheetChamp && <div className="pb-2"><TemplateFile c={sheetChamp} abilities={abilities} /></div>}
      </Sheet>
    </div>
  );
}

function TemplateFile({ c, abilities }: { c: ChampionTemplate; abilities: AbilityTemplate[] }) {
  return (
    <article className="paper on-paper p-4">
      <header className="flex items-start gap-3">
        <div className="w-20 h-20 shrink-0 rounded-[3px] flex items-center justify-center" style={{ background: 'var(--map)' }}>
          <img src={portraitUrl(c.name)} alt="" className="sprite w-[80%] h-[80%] object-contain" />
        </div>
        <div className="min-w-0 pt-1">
          <h2 className="t-stencil text-[2rem] leading-none">{c.name}</h2>
          <KindTab kind={c.kind} className="mt-2" />
        </div>
      </header>

      <dl className="mt-4 grid grid-cols-3 gap-x-2 gap-y-2.5">
        <Stat label="Health" value={c.maxHP} />
        <Stat label="Mana" value={c.maxMana} />
        <Stat label="Actions" value={c.maxActionPointsPerTurn} />
        <Stat label="Speed" value={c.speed} />
        <Stat label="Attack" value={c.attackDamage} />
        <Stat label="Range" value={c.attackRange} />
      </dl>

      <div className="rule mt-4 pt-3">
        <h3 className="t-label text-ink-3 mb-2">Abilities</h3>
        <ul className="space-y-2.5">
          {c.abilityNames.map(name => {
            const a = abilities.find(x => x.name === name);
            if (!a) return <li key={name} className="t-typed text-sm text-ink-3">{name}</li>;
            return (
              <li key={name}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-ui font-bold text-[0.9rem] leading-tight">{a.name}</span>
                  <span className="t-label shrink-0" style={{ color: ABILITY_INK[a.kind] }}>{ABILITY_LABEL[a.kind]}</span>
                </div>
                <p className="t-typed text-[0.8rem] text-ink-2 leading-snug">
                  {abilitySummary({ ...a, effectName: a.effectName ?? null })} · {AREA_LABEL[a.castArea] ?? a.castArea} · range {a.castRange}
                </p>
                <p className="t-typed text-[0.8rem] text-ink-3 leading-snug">
                  {a.manaCost} mana · {a.requiredActionPoints} AP · cooldown {a.baseCooldown}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="manila mt-4 p-3">
        <h3 className="t-stencil text-[1.35rem] flex items-center gap-1.5"><StarIcon size={14} />{LEADER_POWERS[c.kind].name}<span className="t-label ml-1 opacity-75">as leader</span></h3>
        <p className="t-typed text-[0.8rem] leading-snug mt-1">{LEADER_POWERS[c.kind].description}</p>
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="t-label text-ink-3 text-[0.625rem]">{label}</dt>
      <dd className="t-num text-[1.5rem]">{value}</dd>
    </div>
  );
}
