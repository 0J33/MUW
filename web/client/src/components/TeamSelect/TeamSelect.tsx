import { useEffect, useState } from 'react';
import { parseAbilities, parseChampions, type AbilityTemplate, type ChampionTemplate, TEAM_SIZE } from '@muw/shared';
import { CheckIcon, CloseIcon, InfoIcon, StarIcon } from '../icons/Icons.js';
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
        <p className="t-crt text-[1.2rem] leading-[1.05] text-fg-2 mb-3">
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
                  className={`${isMine ? 'panel-hi' : 'panel'} block p-1.5 sm:p-2 cursor-pointer transition-[transform,opacity] duration-100 active:translate-y-[2px] ${blocked && !isMine ? 'opacity-45 cursor-not-allowed' : ''}`}
                  style={{
                    transitionTimingFunction: 'var(--ease-out)',
                    outline: preview?.name === c.name ? '2px solid var(--friend)' : undefined,
                    outlineOffset: 2,
                  }}
                  onClick={() => { if (!(blocked && !isMine)) activate(); else setFocus(c.name); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!(blocked && !isMine)) activate(); } }}
                  onContextMenu={(e) => { e.preventDefault(); if (isMine && !props.locked) props.onUnpick(c.name); }}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') setFocus(c.name); }}
                  onFocus={() => { setFocus(c.name); }}
                >
                  <div className="t-tag px-0.5 h-6 pr-7 flex items-center gap-1.5 truncate">
                    <KindTab kind={c.kind} short />{isLeader ? <span className="text-gold">Leader</span> : isMine ? <span className="text-friend" aria-hidden><CheckIcon size={12} /></span> : null}
                  </div>
                  <div className="relative aspect-square mt-1 flex items-center justify-center bg-screen" style={{ boxShadow: 'inset 0 0 0 2px var(--panel-line)' }}>
                    <img src={portraitUrl(c.name)} alt="" className="sprite w-[76%] h-[76%] object-contain" />
                    {isLeader && <span className="absolute -top-1.5 -left-1.5 text-gold drop-shadow-[2px_2px_0_#000]"><StarIcon size={20} /></span>}
                    {isTaken && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="pstamp text-[0.5rem]">Taken</span>
                      </span>
                    )}
                  </div>
                  <div className="t-crt text-[1.15rem] sm:text-[1.3rem] leading-[0.95] mt-1.5 px-0.5 min-h-8 flex items-center">{c.name}</div>
                </div>
                <button
                  type="button"
                  className="absolute right-0.5 top-0.5 w-8 h-8 flex items-center justify-center text-fg-2 active:translate-y-[1px]"
                  onClick={() => { openFile(c.name); }}
                  aria-label={`Open ${c.name}'s file`}
                >
                  <InfoIcon size={16} />
                </button>
                {isMine && !props.locked && (
                  <button
                    type="button"
                    aria-label={`Remove ${c.name}`}
                    className="absolute right-2.5 top-[34px] sm:top-[38px] z-10 w-8 h-8 flex items-center justify-center bg-muwRed text-white border-2 border-black active:translate-y-[1px]"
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
    <article className="panel p-4">
      <header className="flex items-start gap-3">
        <div className="w-[100px] h-[96px] shrink-0 flex items-center justify-center bg-screen" style={{ boxShadow: 'inset 0 0 0 2px var(--panel-line)' }}>
          <img src={portraitUrl(c.name)} alt="" className="sprite w-[95px] h-[90px] object-contain" />
        </div>
        <div className="min-w-0 pt-1">
          <h2 className="t-arcade text-[0.875rem] sm:text-[1rem] leading-[1.4] break-words">{c.name}</h2>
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
        <h3 className="t-tag text-fg-3 mb-2">Abilities</h3>
        <ul className="space-y-2.5">
          {c.abilityNames.map(name => {
            const a = abilities.find(x => x.name === name);
            if (!a) return <li key={name} className="t-crt text-[1.2rem] text-fg-3">{name}</li>;
            return (
              <li key={name}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="t-crt text-[1.35rem] leading-none">{a.name}</span>
                  <span className="t-tag shrink-0" style={{ color: ABILITY_INK[a.kind] }}>{ABILITY_LABEL[a.kind]}</span>
                </div>
                <p className="t-crt text-[1.15rem] text-fg-2 leading-[1.05]">
                  {abilitySummary({ ...a, effectName: a.effectName ?? null })} · {AREA_LABEL[a.castArea] ?? a.castArea} · range {a.castRange}
                </p>
                <p className="t-crt text-[1.15rem] text-fg-3 leading-[1.05]">
                  {a.manaCost} mana · {a.requiredActionPoints} AP · cooldown {a.baseCooldown}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="panel-hi mt-4 p-3">
        <h3 className="t-arcade text-[0.75rem] marquee-sm flex items-center gap-2 leading-[1.4]"><StarIcon size={14} />{LEADER_POWERS[c.kind].name}<span className="t-tag text-fg-2">as leader</span></h3>
        <p className="t-crt text-[1.2rem] leading-[1.05] mt-2 text-fg-2">{LEADER_POWERS[c.kind].description}</p>
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="t-tag text-fg-3">{label}</dt>
      <dd className="t-score text-[0.875rem] mt-1.5">{value}</dd>
    </div>
  );
}
