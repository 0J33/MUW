import { useEffect, useState } from 'react';
import type { AbilityInstance, ChampionInstance, ChampionKind } from '@muw/shared';
import { LEADER_POWERS } from '../leader/leaderPowers.js';
import { ABILITY_INK, abilitySummary } from '../dossier/copy.js';
import { FlagIcon, StarIcon } from '../icons/Icons.js';

export interface AbilityTrayProps {
  champion: ChampionInstance | null;
  isLeaderTurn: boolean;
  leaderKind: ChampionKind | null; // null when the viewer's leader has fallen
  leaderAbilityUsed: boolean;
  pending: 'move' | 'attack' | string | null; // ability name when an ability is queued
  onAttack: () => void;
  onMove: () => void;
  onCastAbility: (abilityName: string) => void;
  onLeaderAbility: () => void;
  onEndTurn: () => void;
  onSurrender: () => void;
  yourTurn: boolean;
}

// The order tray: every action the active champion can take, with its
// cost printed on the button. Fixed slots so nothing jumps between turns.
export function AbilityTray(props: AbilityTrayProps) {
  const { champion: c, yourTurn, isLeaderTurn, leaderKind, leaderAbilityUsed, pending } = props;
  const leaderPower = leaderKind ? LEADER_POWERS[leaderKind] : null;
  const ap = c?.currentActionPoints ?? 0;
  const off = !c || !yourTurn;

  const leaderStatus = !leaderPower ? 'Leader fallen'
    : leaderAbilityUsed ? 'Used'
    : !isLeaderTurn ? "Leader's turn only"
    : 'Ready';

  return (
    <div className="plate p-1.5 sm:p-2 grid gap-1.5 grid-cols-4 lg:flex lg:items-stretch" role="toolbar" aria-label="Actions">
      <div className="col-span-4 grid grid-cols-3 gap-1.5 lg:flex lg:order-2 lg:flex-1">
        {[0, 1, 2].map(i => {
          const a = c?.abilities[i];
          if (!a) return <div key={i} className="rounded border border-dashed border-desk-line min-h-[56px] lg:flex-1" aria-hidden />;
          return (
            <AbilityButton
              key={a.name}
              a={a}
              hotkey={String(i + 1)}
              yourTurn={yourTurn}
              mana={c!.mana}
              ap={ap}
              pressed={pending === a.name}
              onClick={() => { props.onCastAbility(a.name); }}
            />
          );
        })}
      </div>

      <button
        className="btn lg:order-1 flex-col !gap-0 !min-h-[52px] lg:w-[104px]"
        onClick={props.onMove}
        disabled={off || ap < 1}
        aria-pressed={pending === 'move'}
        data-pressed={pending === 'move'}
        title="Move one square (M)"
      >
        <span>Move <kbd>M</kbd></span>
        <span className="t-typed normal-case tracking-normal font-normal text-[0.7rem] opacity-80">1 AP</span>
      </button>
      <button
        className="btn lg:order-1 flex-col !gap-0 !min-h-[52px] lg:w-[104px]"
        onClick={props.onAttack}
        disabled={off || ap < 2}
        aria-pressed={pending === 'attack'}
        data-pressed={pending === 'attack'}
        title="Attack in a direction (F)"
      >
        <span>Attack <kbd>F</kbd></span>
        <span className="t-typed normal-case tracking-normal font-normal text-[0.7rem] opacity-80">2 AP</span>
      </button>

      <button
        className="btn lg:order-3 flex-col !items-start !gap-0 !min-h-[52px] !px-2.5 lg:w-[150px] text-left"
        style={leaderPower && !leaderAbilityUsed && isLeaderTurn && yourTurn ? { ['--btn-bg' as string]: 'var(--gold)', ['--btn-fg' as string]: 'var(--manila-ink)', ['--btn-edge' as string]: 'var(--gold)' } : undefined}
        onClick={props.onLeaderAbility}
        disabled={!yourTurn || !isLeaderTurn || leaderAbilityUsed || !leaderPower}
        title={leaderPower ? `${leaderPower.name}: ${leaderPower.description} (L)` : 'Your leader has fallen'}
      >
        <span className="flex items-center gap-1 sm:gap-1.5 w-full min-w-0">
          <StarIcon size={12} className="shrink-0" />
          <span className="text-[0.68rem] sm:text-[0.8125rem] leading-tight whitespace-nowrap" style={{ fontStretch: '62%' }}>{leaderPower?.name ?? 'Leader'}</span>
          <kbd>L</kbd>
        </span>
        <span className="hidden sm:block [@media(min-height:760px)]:block t-typed normal-case tracking-normal font-normal text-[0.65rem] sm:text-[0.7rem] leading-tight opacity-80 w-full">{leaderStatus}</span>
      </button>

      <button
        className="btn btn-primary lg:order-4 !min-h-[52px] lg:w-[140px] whitespace-nowrap"
        onClick={props.onEndTurn}
        disabled={off}
        title="End this champion's turn (E)"
      >
        End turn <kbd>E</kbd>
      </button>

      <div className="hidden lg:flex lg:order-5">
        <SurrenderButton onConfirm={props.onSurrender} />
      </div>
    </div>
  );
}

function AbilityButton({ a, hotkey, yourTurn, mana, ap, pressed, onClick }: {
  a: AbilityInstance; hotkey: string; yourTurn: boolean; mana: number; ap: number; pressed: boolean; onClick: () => void;
}) {
  const reason = a.currentCooldown > 0 ? `Cooldown ${a.currentCooldown}`
    : ap < a.requiredActionPoints ? `Needs ${a.requiredActionPoints} AP`
    : mana < a.manaCost ? `Needs ${a.manaCost} mana`
    : null;
  const disabled = !yourTurn || !!reason;
  return (
    <button
      className="btn flex-col !items-start !justify-center !gap-0.5 !px-2 sm:!px-2.5 !py-1.5 text-left normal-case tracking-normal min-w-0 lg:flex-1 !min-h-[56px]"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      data-pressed={pressed}
      title={`${a.name}: ${abilitySummary(a)} (${hotkey})`}
    >
      <span className="flex items-start gap-1.5 w-full min-w-0">
        <i className="block mt-[3px] w-2 h-2 rounded-[1px] shrink-0" style={{ background: ABILITY_INK[a.kind] }} aria-hidden />
        <span className="font-ui font-bold text-[0.75rem] sm:text-[0.8125rem] leading-[1.1] line-clamp-2 sm:line-clamp-1 break-words" style={{ fontStretch: '80%' }}>{a.name}</span>
        <kbd className="ml-auto shrink-0">{hotkey}</kbd>
      </span>
      <span className="hidden sm:block [@media(min-height:760px)]:block t-typed text-[0.7rem] leading-tight opacity-85 w-full sm:truncate">{abilitySummary(a)}</span>
      <span className="t-typed text-[0.7rem] leading-tight w-full flex gap-x-1.5 flex-wrap" style={{ color: reason && yourTurn ? '#e88a80' : 'var(--chalk-2)' }}>
        {reason && yourTurn ? reason : (<><span className="whitespace-nowrap">{a.requiredActionPoints} AP</span><span className="whitespace-nowrap">{a.manaCost} mana</span></>)}
      </span>
    </button>
  );
}

// Surrender is irreversible, so it takes two presses: the first arms it
// for three seconds.
export function SurrenderButton({ onConfirm, className }: { onConfirm: () => void; className?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const t = setTimeout(() => { setArmed(false); }, 3000);
    return () => { clearTimeout(t); };
  }, [armed]);
  return (
    <button
      className={`btn ${armed ? 'btn-danger' : 'btn-ghost'} !min-h-[52px] ${className ?? ''}`}
      onClick={() => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}
      title="Surrender the match"
    >
      <FlagIcon size={15} />
      {armed ? 'Confirm' : 'Surrender'}
    </button>
  );
}
