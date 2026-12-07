import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ChampionInstance, Direction, GameStateView } from '@muw/shared';
import { Board, type BoardFx, type FxKind } from '../Board/Board.js';
import { AbilityTray, SurrenderButton } from '../AbilityTray/AbilityTray.js';
import { ChampionCard } from '../ChampionCard/ChampionCard.js';
import { TurnTracker } from '../TurnTracker/TurnTracker.js';
import { SettingsCog } from '../Settings/SettingsCog.js';
import { Sheet } from '../ui/Sheet.js';
import { useSfx } from '../../hooks/useSfx.js';
import { LEADER_POWERS } from '../leader/leaderPowers.js';
import { portraitUrl } from '../dossier/copy.js';
import { MenuDotsIcon, StarIcon } from '../icons/Icons.js';

type Intent =
  | { kind: 'none' }
  | { kind: 'move' }
  | { kind: 'attack' }
  | { kind: 'castAbility'; abilityName: string; area: string };

export interface MatchActions {
  move: (d: Direction) => void;
  attack: (d: Direction) => void;
  castAbility: (abilityName: string, target: import('@muw/shared').AbilityTarget) => void;
  leaderAbility: () => void;
  endTurn: () => void;
  surrender: () => void;
}

interface LogEntry { id: number; text: string; tone: 'info' | 'damage' | 'heal' | 'effect' | 'turn' | 'leader' }

export function MatchView({
  state, viewerUserId, actions, headerExtra, modeLabel, opponentLabel, onRematch, neutralVerdict, selfLabel,
}: {
  state: GameStateView;
  viewerUserId: string;
  actions: MatchActions;
  headerExtra?: React.ReactNode;
  modeLabel?: string;
  opponentLabel?: string;
  onRematch?: () => void;
  // Hotseat: both players share the screen, so the verdict names the
  // winner instead of speaking to "you".
  neutralVerdict?: boolean;
  // Label for the viewer's own strip ("You" unless the seat is shared).
  selfLabel?: string;
}) {
  const [intent, setIntent] = useState<Intent>({ kind: 'none' });
  const { play } = useSfx();

  const me = state.players.find(p => p.userId === viewerUserId);
  const myIndex: 0 | 1 = (me?.seatIndex ?? 0) as 0 | 1;
  const currentChamp = state.champions.find(c => c.id === state.currentChampionId) ?? null;
  const isMyTurn = !!currentChamp && currentChamp.ownerIndex === myIndex;
  const isLeader = currentChamp ? me?.leader === currentChamp.name : false;
  const leaderUsed = myIndex === 0 ? state.firstLeaderAbilityUsed : state.secondLeaderAbilityUsed;

  // ─── Feedback derived from state diffs ───────────────────────────────
  // Every snapshot is diffed against the last one: HP changes become a
  // floating number + a wash (and a shake for damage), new effects a violet
  // wash, removed champions a K.O. ghost, and every change a log line.
  const [fx, setFx] = useState<BoardFx>({ washes: {}, floaters: [], ghosts: [] });
  const fxKeyRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  useEffect(() => () => { for (const t of timersRef.current) clearTimeout(t); }, []);
  function later(fn: () => void, ms: number) {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
  }

  const prevRef = useRef<{
    hp: Record<string, number>;
    effects: Record<string, string[]>;
    current: string | null;
    champs: Record<string, ChampionInstance>;
  } | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const logIdRef = useRef(0);

  useEffect(() => {
    const snap = {
      hp: {} as Record<string, number>,
      effects: {} as Record<string, string[]>,
      current: state.currentChampionId,
      champs: {} as Record<string, ChampionInstance>,
    };
    for (const c of state.champions) {
      snap.hp[c.id] = c.currentHP;
      snap.effects[c.id] = c.appliedEffects.map(e => `${e.name}:${e.duration}`);
      snap.champs[c.id] = c;
    }
    const prev = prevRef.current;
    prevRef.current = snap;
    if (!prev) return;

    const lines: Array<Omit<LogEntry, 'id'>> = [];
    const washes: BoardFx['washes'] = {};
    const floaters: BoardFx['floaters'] = [];
    const ghosts: BoardFx['ghosts'] = [];
    const bump = () => { fxKeyRef.current += 1; return fxKeyRef.current; };

    for (const c of state.champions) {
      const before = prev.hp[c.id];
      if (typeof before === 'number' && before !== c.currentHP) {
        const delta = c.currentHP - before;
        const kind: FxKind = delta < 0 ? 'damage' : 'heal';
        washes[c.id] = { key: bump(), kind };
        floaters.push({ key: bump(), x: c.x, y: c.y, delta });
        lines.push(delta < 0 ? { text: `${c.name} took ${-delta} damage`, tone: 'damage' } : { text: `${c.name} healed ${delta}`, tone: 'heal' });
      }
      const was = new Set(prev.effects[c.id] ?? []);
      const now = new Set(snap.effects[c.id] ?? []);
      let gained = false;
      for (const e of now) {
        const [name] = e.split(':');
        if (![...was].some(x => x.startsWith(`${name}:`))) { lines.push({ text: `${c.name} gained ${name}`, tone: 'effect' }); gained = true; }
      }
      for (const e of was) {
        const [name] = e.split(':');
        if (![...now].some(x => x.startsWith(`${name}:`))) lines.push({ text: `${c.name}: ${name} expired`, tone: 'effect' });
      }
      if (gained && !washes[c.id]) washes[c.id] = { key: bump(), kind: 'cc' };
    }
    for (const id of Object.keys(prev.champs)) {
      if (!snap.champs[id]) {
        const gone = prev.champs[id]!;
        ghosts.push({ key: bump(), champ: gone });
        if (prev.hp[id] && prev.hp[id]! > 0) floaters.push({ key: bump(), x: gone.x, y: gone.y, delta: -prev.hp[id]! });
        lines.push({ text: `${gone.name} was knocked out`, tone: 'damage' });
      }
    }
    if (prev.current !== snap.current && snap.current) {
      const c = snap.champs[snap.current];
      if (c) lines.push({ text: `${c.name}'s turn`, tone: 'turn' });
    }

    if (lines.length) {
      setLog(old => [...old, ...lines.map(l => { logIdRef.current += 1; return { ...l, id: logIdRef.current }; })].slice(-60));
    }
    if (Object.keys(washes).length || floaters.length || ghosts.length) {
      setFx(old => ({
        washes: { ...old.washes, ...washes },
        floaters: [...old.floaters, ...floaters].slice(-12),
        ghosts: [...old.ghosts, ...ghosts],
      }));
      const fk = new Set(floaters.map(f => f.key));
      const gk = new Set(ghosts.map(g => g.key));
      later(() => { setFx(old => ({ ...old, floaters: old.floaters.filter(f => !fk.has(f.key)) })); }, 900);
      if (ghosts.length) later(() => { setFx(old => ({ ...old, ghosts: old.ghosts.filter(g => !gk.has(g.key)) })); }, 1250);
      if (ghosts.length) play('die');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);


  // ─── Keyboard ────────────────────────────────────────────────────────
  // Player 1 sees the board flipped, so their visual UP is engine DOWN.
  const flip = myIndex === 1;
  const dirKeys: Record<string, Direction> = {
    ArrowUp: flip ? 'DOWN' : 'UP', ArrowDown: flip ? 'UP' : 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT',
    w: flip ? 'DOWN' : 'UP', s: flip ? 'UP' : 'DOWN', a: 'LEFT', d: 'RIGHT',
  };

  function triggerAbility(name: string): void {
    const a = currentChamp?.abilities.find(x => x.name === name);
    if (!a) return;
    if (a.castArea === 'SELFTARGET') { actions.castAbility(name, { kind: 'self' }); play(a.kind === 'HEL' ? 'heal' : 'cast'); return; }
    if (a.castArea === 'TEAMTARGET') { actions.castAbility(name, { kind: 'team' }); play(a.kind === 'HEL' ? 'heal' : 'cast'); return; }
    if (a.castArea === 'SURROUND') { actions.castAbility(name, { kind: 'surround' }); play('cast'); return; }
    setIntent(prev => (prev.kind === 'castAbility' && prev.abilityName === name ? { kind: 'none' } : { kind: 'castAbility', abilityName: name, area: a.castArea }));
  }

  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const dir = dirKeys[ev.key];
      // Move stays armed so moves can be chained; Esc dismisses it.
      if (intent.kind === 'move' && dir) { ev.preventDefault(); actions.move(dir); play('move'); return; }
      if (intent.kind === 'attack' && dir) { ev.preventDefault(); actions.attack(dir); setIntent({ kind: 'none' }); play('attack'); return; }
      if (intent.kind === 'castAbility' && dir && intent.area === 'DIRECTIONAL') {
        ev.preventDefault();
        actions.castAbility(intent.abilityName, { kind: 'direction', dir });
        setIntent({ kind: 'none' });
        play('cast');
        return;
      }
      if (ev.key === 'Escape') setIntent({ kind: 'none' });
      if (ev.key === 'm') setIntent({ kind: 'move' });
      if (ev.key === 'f') setIntent({ kind: 'attack' });
      if (ev.key === 'e') { actions.endTurn(); play('select'); }
      if (ev.key === 'l' && isLeader && !leaderUsed) { actions.leaderAbility(); play('leader'); }
      if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
        const a = currentChamp?.abilities[Number(ev.key) - 1];
        if (a) triggerAbility(a.name);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); };
  });

  const selectable = useMemo(() => selectableFor(intent, currentChamp, state), [intent, currentChamp, state]);
  const validDirs = useMemo(() => validEngineDirsFor(intent, currentChamp, state), [intent, currentChamp, state]);

  function onCellClick(x: number, y: number): void {
    if (intent.kind === 'castAbility' && intent.area === 'SINGLETARGET') {
      if (selectable && !selectable.has(`${x},${y}`)) return;
      actions.castAbility(intent.abilityName, { kind: 'cell', x, y });
      setIntent({ kind: 'none' });
      play('cast');
    }
  }

  const showPicker = isMyTurn && currentChamp && (
    intent.kind === 'move' || intent.kind === 'attack' || (intent.kind === 'castAbility' && intent.area === 'DIRECTIONAL')
  );
  const pickerProp = showPicker ? {
    championId: currentChamp.id,
    validEngineDirs: validDirs,
    onPick: (engineDir: Direction) => {
      if (intent.kind === 'move') { actions.move(engineDir); play('move'); return; }
      if (intent.kind === 'attack') { actions.attack(engineDir); play('attack'); }
      else if (intent.kind === 'castAbility' && intent.area === 'DIRECTIONAL') {
        actions.castAbility(intent.abilityName, { kind: 'direction', dir: engineDir });
        play('cast');
      }
      setIntent({ kind: 'none' });
    },
    onCancel: () => { setIntent({ kind: 'none' }); },
  } : null;

  const leaderIds = useMemo(() => {
    const out = new Set<string>();
    for (const p of state.players) {
      if (!p.leader) continue;
      const c = state.champions.find(c => c.ownerIndex === p.seatIndex && c.name === p.leader);
      if (c) out.add(c.id);
    }
    return out;
  }, [state.players, state.champions]);
  const myLeaderChamp = state.champions.find(c => c.ownerIndex === myIndex && leaderIds.has(c.id)) ?? null;

  // ─── Inspection: hover on desktop, tap anywhere ──────────────────────
  const [hovered, setHovered] = useState<string | null>(null);
  const [sheet, setSheet] = useState<null | { kind: 'info' } | { kind: 'unit'; id: string }>(null);
  // A new turn clears any queued intent and returns the rail to the
  // active champion.
  useEffect(() => { setIntent({ kind: 'none' }); setHovered(null); }, [state.currentChampionId]);
  const railChamp = state.champions.find(c => c.id === hovered) ?? currentChamp;
  // Desktop has a rail that shows the inspected file; narrower layouts
  // open it in a sheet. Tap works the same everywhere, nothing is hover-only.
  function inspect(c: ChampionInstance) {
    if (window.matchMedia('(min-width: 1024px)').matches) setHovered(c.id);
    else setSheet({ kind: 'unit', id: c.id });
  }
  const sheetChamp = sheet?.kind === 'unit' ? state.champions.find(c => c.id === sheet.id) ?? null : currentChamp;

  // Hold the verdict for a beat so the final K.O. plays out.
  const [showVictory, setShowVictory] = useState(false);
  useEffect(() => {
    if (state.phase === 'ended') {
      if (state.endReason === 'surrendered') { setShowVictory(true); return undefined; }
      const t = setTimeout(() => { setShowVictory(true); }, 1100);
      return () => { clearTimeout(t); };
    }
    setShowVictory(false);
    return undefined;
  }, [state.phase, state.endReason]);

  if (state.phase === 'ended' && showVictory) {
    const winner = state.winnerIndex !== null ? state.players[state.winnerIndex] : null;
    const won = winner?.userId === viewerUserId;
    return <VictoryScreen won={won} neutral={neutralVerdict} winnerName={winner?.username ?? ''} endReason={state.endReason} survivors={state.champions} onRematch={onRematch} />;
  }

  const enemySeat = state.players.find(p => p.userId !== viewerUserId);
  const mySeat = state.players.find(p => p.userId === viewerUserId);
  const enemyIndex = (myIndex === 0 ? 1 : 0) as 0 | 1;
  const enemyLeaderUsed = myIndex === 0 ? state.secondLeaderAbilityUsed : state.firstLeaderAbilityUsed;
  const pending = intent.kind === 'none' ? null : intent.kind === 'castAbility' ? intent.abilityName : intent.kind;
  const turnOwner = currentChamp ? state.players.find(p => p.seatIndex === currentChamp.ownerIndex) : null;

  const hint = !isMyTurn ? null
    : intent.kind === 'move' ? 'Pick a direction to move. Moves chain until you cancel.'
    : intent.kind === 'attack' ? 'Pick a direction to attack.'
    : intent.kind === 'castAbility' && intent.area === 'DIRECTIONAL' ? `${intent.abilityName}: pick a direction.`
    : intent.kind === 'castAbility' && intent.area === 'SINGLETARGET' ? `${intent.abilityName}: tap a marked square.`
    : null;

  const turnBanner = (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={state.currentChampionId ?? 'none'}
        initial={{ opacity: 0, filter: 'blur(4px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(4px)' }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="flex items-center gap-2 min-w-0"
      >
        {currentChamp && (
          <>
            {/* Narrow screens: the chip collapses to a dot (manila = yours). */}
            <span
              className="sm:hidden w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: isMyTurn ? 'var(--manila)' : 'var(--foe)' }}
              aria-hidden
            />
            <span className="sr-only sm:not-sr-only t-label sm:px-2 sm:py-1 sm:rounded-[3px] shrink-0"
              style={isMyTurn ? { background: 'var(--manila)', color: 'var(--manila-ink)' } : { background: 'var(--desk-3)', color: 'var(--chalk-2)' }}
            >
              {isMyTurn ? 'Your turn' : `${opponentLabel ?? turnOwner?.username ?? 'Opponent'}`}
            </span>
            <span className="font-ui font-bold text-[0.875rem] sm:text-[0.9375rem] leading-tight whitespace-nowrap" style={{ fontStretch: '75%' }}>{currentChamp.name}</span>
            <span className="t-typed text-chalk-2 text-[0.8rem] sm:text-sm shrink-0">{currentChamp.currentActionPoints} AP</span>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );

  return (
    <div className="h-dvh w-screen flex flex-col overflow-hidden pt-safe px-safe pb-safe gap-2 lg:gap-3">
      <header className="flex items-center gap-3 shrink-0 min-h-[44px]">
        <a href="/" className="t-stencil text-[1.35rem] text-manila shrink-0 leading-none" aria-label="Back to menu">MUW</a>
        <span className="t-label text-chalk-3 hidden sm:inline shrink-0">{modeLabel ?? `Room ${state.code}`}</span>
        <div className="flex-1 min-w-0 flex justify-center">{turnBanner}</div>
        {headerExtra}
        <button className="btn btn-ghost btn-icon lg:hidden" onClick={() => { setSheet({ kind: 'info' }); }} aria-label="Match info: files, turn order, log">
          <MenuDotsIcon size={20} />
        </button>
        <SettingsCog />
      </header>

      <div className="flex-1 min-h-0 flex gap-3">
        <aside className="hidden lg:flex w-[208px] shrink-0 flex-col gap-3 min-h-0">
          <section className="plate p-3">
            <h2 className="t-label text-chalk-3 mb-2">Turn order</h2>
            <TurnTracker turnOrder={state.turnOrder} champions={state.champions} currentId={state.currentChampionId} leaderIds={leaderIds} viewerIndex={myIndex} />
          </section>
          <section className="paper on-paper flex-1 min-h-0 flex flex-col p-3">
            <h2 className="t-label text-ink-3 mb-1.5">Operations log</h2>
            <LogList log={log} />
          </section>
        </aside>

        <main className="flex-1 min-w-0 flex flex-col justify-center gap-2 min-h-0">
          <SideStrip seat={enemySeat} champions={state.champions} forIndex={enemyIndex} viewerIndex={myIndex} leaderIds={leaderIds} leaderUsed={enemyLeaderUsed} currentId={state.currentChampionId} onPick={inspect} label={opponentLabel ?? enemySeat?.username ?? 'Opponent'} />
          {/* Portrait phones: the board is width-bound, so cap its area at
              board + hint band and let the strips hug it. */}
          <div className="flex-1 min-h-0 relative max-h-[calc(100vw-1.5rem+34px)] lg:max-h-none" style={{ containerType: 'size' }}>
            {/* The board leaves a 34px band above it for the intent hint, so
                the hint never covers the map. */}
            <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ top: 'calc(50% + 17px)', width: 'min(100cqw, calc(100cqh - 34px))', height: 'min(100cqw, calc(100cqh - 34px))' }}>
              <Board
                state={state}
                viewerIndex={myIndex}
                selectableCells={selectable}
                onCellClick={onCellClick}
                onUnitClick={inspect}
                onUnitHover={(c) => { setHovered(c?.id ?? null); }}
                directionPicker={pickerProp}
                leaderIds={leaderIds}
                fx={fx}
              />
              <AnimatePresence>
                {hint && (
                  <motion.div
                    key="hint"
                    initial={{ opacity: 0, transform: 'translate(-50%, -6px)' }}
                    animate={{ opacity: 1, transform: 'translate(-50%, 0px)' }}
                    exit={{ opacity: 0, transform: 'translate(-50%, -6px)' }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className="absolute left-1/2 bottom-full mb-1.5 z-40 paper px-3 py-1 t-typed text-[0.75rem] sm:text-[0.78rem] leading-tight font-bold text-center w-max max-w-[96%]"
                    role="status"
                  >
                    {hint} <span className="hidden lg:inline text-ink-3">Esc cancels.</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <SideStrip seat={mySeat} champions={state.champions} forIndex={myIndex} viewerIndex={myIndex} leaderIds={leaderIds} leaderUsed={leaderUsed} currentId={state.currentChampionId} onPick={inspect} label={selfLabel ?? 'You'} />
        </main>

        <aside className="hidden lg:flex w-[300px] shrink-0 flex-col gap-3 min-h-0 overflow-y-auto sheet-scroll pr-0.5">
          {railChamp && (
            <ChampionCard
              champ={railChamp}
              side={railChamp.ownerIndex === myIndex ? 'friend' : 'foe'}
              isLeader={leaderIds.has(railChamp.id)}
            />
          )}
          <LeaderPowerNote champ={myLeaderChamp} used={leaderUsed} />
        </aside>
      </div>

      <AbilityTray
        champion={currentChamp}
        isLeaderTurn={!!isLeader}
        leaderKind={myLeaderChamp?.kind ?? null}
        leaderAbilityUsed={leaderUsed}
        yourTurn={isMyTurn}
        pending={pending}
        onAttack={() => { setIntent(i => (i.kind === 'attack' ? { kind: 'none' } : { kind: 'attack' })); }}
        onMove={() => { setIntent(i => (i.kind === 'move' ? { kind: 'none' } : { kind: 'move' })); }}
        onCastAbility={triggerAbility}
        onLeaderAbility={() => { actions.leaderAbility(); play('leader'); }}
        onEndTurn={() => { actions.endTurn(); play('select'); }}
        onSurrender={actions.surrender}
      />

      <Sheet open={!!sheet} onClose={() => { setSheet(null); }} title={sheet?.kind === 'unit' ? 'Champion file' : 'Match file'}>
        <div className="space-y-4">
          {sheetChamp && (
            <ChampionCard champ={sheetChamp} side={sheetChamp.ownerIndex === myIndex ? 'friend' : 'foe'} isLeader={leaderIds.has(sheetChamp.id)} />
          )}
          {sheet?.kind === 'info' && (
            <>
              <LeaderPowerNote champ={myLeaderChamp} used={leaderUsed} />
              <section className="plate p-3">
                <h2 className="t-label text-chalk-3 mb-2">Turn order</h2>
                <TurnTracker turnOrder={state.turnOrder} champions={state.champions} currentId={state.currentChampionId} leaderIds={leaderIds} viewerIndex={myIndex} />
              </section>
              <section className="paper on-paper p-3 flex flex-col h-56">
                <h2 className="t-label text-ink-3 mb-1.5">Operations log</h2>
                <LogList log={log} />
              </section>
              <div className="flex justify-end">
                <SurrenderButton onConfirm={() => { setSheet(null); actions.surrender(); }} />
              </div>
            </>
          )}
        </div>
      </Sheet>
    </div>
  );
}

function LeaderPowerNote({ champ, used }: { champ: ChampionInstance | null; used: boolean }) {
  return (
    <section className="manila p-3">
      {champ ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <h2 className="t-stencil text-[1.5rem] flex items-center gap-1.5"><StarIcon size={16} />{LEADER_POWERS[champ.kind].name}</h2>
            <span className="t-label px-1.5 py-0.5 rounded-[2px]" style={used ? { color: 'rgba(58,42,16,0.6)' } : { background: 'var(--manila-ink)', color: 'var(--manila)' }}>{used ? 'Used' : 'Ready'}</span>
          </div>
          <p className="t-typed text-[0.8rem] leading-snug mt-1">{LEADER_POWERS[champ.kind].description}</p>
          <p className="t-typed text-[0.8rem] mt-2 opacity-80">Your leader power. Fires on {champ.name}&apos;s turn, once per match.</p>
        </>
      ) : (
        <>
          <h2 className="t-stencil text-[1.5rem]">Leader fallen</h2>
          <p className="t-typed text-[0.85rem] mt-1">Your leader power is lost with them.</p>
        </>
      )}
    </section>
  );
}

function LogList({ log }: { log: LogEntry[] }) {
  const ref = useRef<HTMLOListElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log.length]);
  return (
    <ol ref={ref} className="flex-1 min-h-0 overflow-y-auto sheet-scroll t-typed text-[0.78rem] leading-snug space-y-0.5 pr-1" aria-live="polite">
      {log.length === 0 && <li className="text-ink-3">Waiting for the first move.</li>}
      {log.map(e => (
        <li key={e.id} style={{
          color: e.tone === 'damage' ? 'var(--foe)' : e.tone === 'heal' ? 'var(--heal)' : e.tone === 'effect' ? 'var(--cc)' : 'var(--ink)',
          fontWeight: e.tone === 'turn' ? 700 : 400,
          marginTop: e.tone === 'turn' ? '0.4rem' : undefined,
        }}>{e.text}</li>
      ))}
    </ol>
  );
}

// One team in a single row: the bilateral strips above and below the board.
function SideStrip({ seat, champions, forIndex, viewerIndex, leaderIds, leaderUsed, currentId, onPick, label }: {
  seat: { username: string } | undefined;
  champions: ChampionInstance[];
  forIndex: 0 | 1;
  viewerIndex: 0 | 1;
  leaderIds: Set<string>;
  leaderUsed: boolean;
  currentId: string | null;
  onPick: (c: ChampionInstance) => void;
  label: string;
}) {
  if (!seat) return null;
  const team = champions.filter(c => c.ownerIndex === forIndex);
  const side = forIndex === viewerIndex ? 'var(--friend)' : 'var(--foe)';
  return (
    <div className="flex items-center gap-2 shrink-0 min-h-[44px]">
      <div className="shrink-0 w-[60px] sm:w-[92px] min-w-0">
        <div className="font-ui font-bold text-[0.8125rem] truncate leading-tight" style={{ color: side, fontStretch: '70%' }}>{label}</div>
        <div className="t-label text-[0.6rem] text-chalk-3 truncate hidden sm:block">Power {leaderUsed ? 'used' : 'ready'}</div>
      </div>
      <ul className="flex-1 grid grid-cols-3 gap-1.5 min-w-0">
        {team.map(c => {
          const pct = Math.max(0, Math.min(1, c.currentHP / c.maxHP));
          const now = c.id === currentId;
          return (
            <li key={c.id} className="min-w-0">
              <button
                type="button"
                onClick={() => { onPick(c); }}
                className="w-full flex items-center gap-1.5 rounded-[4px] px-1.5 py-1 text-left min-h-[44px]"
                style={{ background: now ? 'var(--desk-3)' : 'var(--desk-2)', boxShadow: now ? `inset 0 0 0 1.5px var(--manila)` : 'inset 0 0 0 1px var(--desk-line)' }}
                aria-label={`${c.name}, ${c.currentHP} of ${c.maxHP} health. Open file.`}
              >
                <span className="relative w-7 h-7 shrink-0 rounded-[3px] flex items-center justify-center" style={{ background: 'var(--map)', boxShadow: `inset 0 0 0 1.5px ${side}` }}>
                  <img src={portraitUrl(c.name)} alt="" className="sprite w-[80%] h-[80%] object-contain" />
                  {leaderIds.has(c.id) && <span className="absolute -top-1.5 -left-1.5 text-gold drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)]" aria-label="Leader"><StarIcon size={11} /></span>}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start gap-1 font-ui text-[0.7rem] sm:text-[0.72rem] font-semibold leading-[1.1] text-chalk" style={{ fontStretch: '70%' }}>
                    <span className="min-w-0">{c.name}</span>
                  </span>
                  <span className="block mt-0.5 h-1 rounded-[1px] bg-desk overflow-hidden">
                    <span className="block h-full origin-left" style={{ transform: `scaleX(${pct})`, background: pct < 0.3 ? 'var(--foe)' : 'var(--chalk)', transition: 'transform 320ms var(--ease-out)' }} />
                  </span>
                  <span className="t-typed text-[0.65rem] text-chalk-2 leading-none hidden sm:block mt-0.5">{c.currentHP}/{c.maxHP}</span>
                </span>
              </button>
            </li>
          );
        })}
        {Array.from({ length: Math.max(0, 3 - team.length) }).map((_, i) => (
          <li key={`ko-${i}`} className="min-h-[44px] rounded-[4px] border border-dashed border-desk-line flex items-center justify-center">
            <span className="stamp text-[0.7rem]" style={{ ['--stamp-rot' as string]: '-4deg' }}>K.O.</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function selectableFor(intent: Intent, c: ChampionInstance | null, state: GameStateView): Set<string> | undefined {
  if (!c || intent.kind !== 'castAbility' || intent.area !== 'SINGLETARGET') return undefined;
  const a = c.abilities.find(x => x.name === intent.abilityName);
  if (!a) return undefined;
  const out = new Set<string>();
  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 5; y++) {
      const dist = Math.abs(x - c.x) + Math.abs(y - c.y);
      if (dist > 0 && dist <= a.castRange) {
        const cell = state.board[x]?.[y];
        if (cell) out.add(`${x},${y}`);
      }
    }
  }
  return out;
}

// Engine directions that would actually do something for the current
// intent, mirroring the engine's own checks so the picker stays honest.
function validEngineDirsFor(intent: Intent, c: ChampionInstance | null, state: GameStateView): Set<Direction> | undefined {
  if (!c) return undefined;
  if (intent.kind === 'move') {
    if (c.appliedEffects.some(e => e.name === 'Root')) return new Set();
    if (c.currentActionPoints < 1) return new Set();
    const out = new Set<Direction>();
    for (const d of (['UP', 'DOWN', 'LEFT', 'RIGHT'] as Direction[])) {
      const { x, y } = step(c.x, c.y, d);
      if (x < 0 || x >= 5 || y < 0 || y >= 5) continue;
      if (state.board[x]?.[y] === null) out.add(d);
    }
    return out;
  }
  if (intent.kind === 'attack') {
    if (c.appliedEffects.some(e => e.name === 'Disarm')) return new Set();
    if (c.currentActionPoints < 2) return new Set();
    const out = new Set<Direction>();
    for (const d of (['UP', 'DOWN', 'LEFT', 'RIGHT'] as Direction[])) {
      let cx = c.x, cy = c.y;
      for (let i = 0; i < c.attackRange; i++) {
        const next = step(cx, cy, d);
        cx = next.x; cy = next.y;
        if (cx < 0 || cx >= 5 || cy < 0 || cy >= 5) break;
        const cell = state.board[cx]?.[cy];
        if (!cell) continue;
        if (cell.type === 'cover') { out.add(d); break; }
        const target = state.champions.find(z => z.id === cell.id);
        if (!target) continue;
        if (target.ownerIndex === c.ownerIndex) continue;
        out.add(d); break;
      }
    }
    return out;
  }
  if (intent.kind === 'castAbility' && intent.area === 'DIRECTIONAL') {
    const a = c.abilities.find(x => x.name === intent.abilityName);
    if (!a) return new Set();
    if (c.mana < a.manaCost) return new Set();
    if (c.currentActionPoints < a.requiredActionPoints) return new Set();
    if (a.currentCooldown > 0) return new Set();
    if (c.appliedEffects.some(e => e.name === 'Silence')) return new Set();
    const isDamaging = a.kind === 'DMG';
    const isHealing = a.kind === 'HEL';
    const isCC = a.kind === 'CC';
    const isDebuff = isCC && a.effectName !== null
      && (['Stun', 'Root', 'Silence', 'Shock', 'Disarm'] as Array<typeof a.effectName>).includes(a.effectName);
    const isBuff = isCC && !isDebuff;
    const out = new Set<Direction>();
    for (const d of (['UP', 'DOWN', 'LEFT', 'RIGHT'] as Direction[])) {
      let cx = c.x, cy = c.y;
      for (let i = 0; i < a.castRange; i++) {
        const next = step(cx, cy, d);
        cx = next.x; cy = next.y;
        if (cx < 0 || cx >= 5 || cy < 0 || cy >= 5) break;
        const cell = state.board[cx]?.[cy];
        if (!cell) continue;
        if (cell.type === 'cover') {
          if (isDamaging) { out.add(d); break; }
          continue;
        }
        const target = state.champions.find(z => z.id === cell.id);
        if (!target) continue;
        const friendly = target.ownerIndex === c.ownerIndex;
        if ((isDamaging && !friendly) || (isHealing && friendly) || (isCC && isDebuff && !friendly) || (isCC && isBuff && friendly)) {
          out.add(d);
          break;
        }
      }
    }
    return out;
  }
  return undefined;
}

function step(x: number, y: number, d: Direction): { x: number; y: number } {
  if (d === 'UP') return { x: x + 1, y };
  if (d === 'DOWN') return { x: x - 1, y };
  if (d === 'LEFT') return { x, y: y - 1 };
  return { x, y: y + 1 };
}

function VictoryScreen({ won, neutral, winnerName, endReason, survivors, onRematch }: {
  won: boolean;
  neutral?: boolean;
  winnerName: string;
  endReason: 'killed' | 'surrendered' | null;
  survivors: ChampionInstance[];
  onRematch?: () => void;
}) {
  const isPronoun = /^(you|i|we|they)$/i.test(winnerName);
  const subtitle = neutral && winnerName ? `${winnerName} wins the match.`
    : won ? 'You won the match.'
    : winnerName ? `${winnerName} ${isPronoun ? 'win' : 'wins'} the match.`
    : 'The match has ended.';
  const how = endReason === 'surrendered' ? 'Ended by surrender.' : 'Every enemy champion was knocked out.';
  return (
    <div className="h-dvh w-screen flex items-center justify-center p-4 pt-safe pb-safe overflow-y-auto">
      <motion.article
        initial={{ opacity: 0, transform: 'translateY(16px)' }}
        animate={{ opacity: 1, transform: 'translateY(0px)' }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="manila w-full max-w-md p-6 sm:p-8"
      >
        <div className="mb-8 mt-2 flex justify-center">
          <span
            className={`stamp stamp-in whitespace-nowrap text-[clamp(1.7rem,8.5vw,2.9rem)] ${won || neutral ? 'stamp-blue' : ''}`}
            style={{ ['--stamp-rot' as string]: '-7deg', animationDelay: '180ms' }}
          >
            {neutral ? 'Match over' : won ? 'Mission complete' : 'Mission failed'}
          </span>
        </div>
        <p className="t-typed text-[1.05rem] font-bold">{subtitle}</p>
        <p className="t-typed text-[0.9rem] mt-1 opacity-80">{how}</p>
        {survivors.length > 0 && (
          <div className="mt-5">
            <div className="t-label mb-2">Still standing</div>
            <ul className="flex flex-wrap gap-2">
              {survivors.map(c => (
                <li key={c.id} className="paper flex items-center gap-1.5 pl-1 pr-2 py-1">
                  <img src={portraitUrl(c.name)} alt="" className="sprite w-6 h-6 object-contain" />
                  <span className="font-ui text-[0.8rem] font-semibold">{c.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-7 flex flex-wrap gap-2">
          {onRematch && <button className="btn btn-ink" onClick={onRematch}>New match</button>}
          <a href="/" className="btn btn-paper" style={{ ['--btn-edge' as string]: 'var(--manila-ink)', ['--btn-fg' as string]: 'var(--manila-ink)' }}>Back to menu</a>
        </div>
      </motion.article>
    </div>
  );
}
