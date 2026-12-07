import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  applyAttack, applyCastAbility, applyEndTurn, applyLeaderAbility, applyMove, applySurrender,
  createGame, parseAbilities, parseChampions, TEAM_SIZE,
  type AbilityTarget, type Direction, type GameState, type GameStateView,
  currentChampion,
} from '@muw/shared';
import { TeamSelect } from '../components/TeamSelect/TeamSelect.js';
import { DraftLayout } from '../components/TeamSelect/DraftLayout.js';
import { MatchView } from '../components/Match/MatchView.js';

// Two teams, shared device. Between turns we show a "pass to next player"
// overlay so neither side sees the opponent's prep.

type Phase = 'setup0' | 'setup1' | 'match';

export function LocalMatch() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('setup0');
  const [picks, setPicks] = useState<[string[], string[]]>([[], []]);
  const [leaders, setLeaders] = useState<[string | null, string | null]>([null, null]);
  const [state, setState] = useState<GameState | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [data, setData] = useState<{ abilities: ReturnType<typeof parseAbilities>; champions: ReturnType<typeof parseChampions> } | null>(null);

  useEffect(() => {
    void (async () => {
      const [a, c] = await Promise.all([
        fetch('/assets/Abilities.csv').then(r => r.text()),
        fetch('/assets/Champions.csv').then(r => r.text()),
      ]);
      setData({ abilities: parseAbilities(a), champions: parseChampions(c) });
    })();
  }, []);

  const activeSeat: 0 | 1 = phase === 'setup0' ? 0 : 1;
  const mySeatPicks = picks[activeSeat];
  const mySeatLeader = leaders[activeSeat];

  function onPick(name: string) {
    setPicks(prev => {
      const copy: [string[], string[]] = [[...prev[0]], [...prev[1]]];
      if (copy[activeSeat].length >= TEAM_SIZE) return prev;
      if (copy[0].includes(name) || copy[1].includes(name)) return prev;
      copy[activeSeat].push(name);
      return copy;
    });
  }
  function onUnpick(name: string) {
    setPicks(prev => {
      const copy: [string[], string[]] = [[...prev[0]], [...prev[1]]];
      copy[activeSeat] = copy[activeSeat].filter(n => n !== name);
      return copy;
    });
    setLeaders(prev => {
      const copy: [string | null, string | null] = [prev[0], prev[1]];
      if (copy[activeSeat] === name) copy[activeSeat] = null;
      return copy;
    });
  }
  function onSetLeader(name: string) {
    setLeaders(prev => {
      const copy: [string | null, string | null] = [prev[0], prev[1]];
      copy[activeSeat] = name;
      return copy;
    });
  }

  function startMatch() {
    if (!data) return;
    if (picks[0].length !== TEAM_SIZE || picks[1].length !== TEAM_SIZE) return;
    if (!leaders[0] || !leaders[1]) return;
    const g = createGame({
      seed: Math.floor(Math.random() * 0xffffffff),
      abilities: data.abilities,
      champions: data.champions,
      players: [
        { userId: 'local0', name: 'Player 1', teamNames: picks[0], leaderName: leaders[0]! },
        { userId: 'local1', name: 'Player 2', teamNames: picks[1], leaderName: leaders[1]! },
      ],
    });
    setState(g);
    setPhase('match');
    setShowPass(true);
  }

  function runAction(mutate: (g: GameState, uid: string) => unknown) {
    if (!state) return;
    const curr = currentChampion(state);
    if (!curr) return;
    const uid = curr.ownerIndex === 0 ? 'local0' : 'local1';
    const before = curr.id;
    mutate(state, uid);
    setState({ ...state }); // force re-render; engine mutates in place
    const after = currentChampion(state);
    if (after && after.id !== before && after.ownerIndex !== curr.ownerIndex) setShowPass(true);
  }

  const actions = {
    move: (d: Direction) => { runAction((g, uid) => applyMove(g, uid, d)); },
    attack: (d: Direction) => { runAction((g, uid) => applyAttack(g, uid, d)); },
    castAbility: (name: string, target: AbilityTarget) => { runAction((g, uid) => applyCastAbility(g, uid, name, target)); },
    leaderAbility: () => { runAction((g, uid) => applyLeaderAbility(g, uid)); },
    endTurn: () => { runAction((g, uid) => applyEndTurn(g, uid)); },
    surrender: () => { runAction((g, uid) => applySurrender(g, uid)); },
  };

  const view: GameStateView | null = useMemo(() => state ? viewFromLocal(state) : null, [state]);
  const viewerUserId = state ? (currentChampion(state)?.ownerIndex === 0 ? 'local0' : 'local1') : 'local0';

  if (phase !== 'match') {
    const who = activeSeat === 0 ? 'Player 1' : 'Player 2';
    const ready = mySeatPicks.length === TEAM_SIZE && !!mySeatLeader;
    const status = mySeatPicks.length < TEAM_SIZE ? `${who}: pick ${TEAM_SIZE - mySeatPicks.length} more.`
      : !mySeatLeader ? `${who}: tap a squad member again to make them leader.`
      : phase === 'setup0' ? 'Squad ready. Hand the device to Player 2.' : 'Both squads ready.';
    return (
      <DraftLayout
        title={`Hotseat · ${who}`}
        subtitle={activeSeat === 0 ? 'Draft your squad, then pass the device.' : "Player 1's picks are marked Taken."}
        accent={activeSeat === 0 ? 'friend' : 'foe'}
        onBack={() => { if (phase === 'setup1') setPhase('setup0'); else navigate('/'); }}
        backLabel={phase === 'setup1' ? 'Player 1' : 'Menu'}
        picks={mySeatPicks}
        leader={mySeatLeader}
        status={status}
        action={phase === 'setup0' ? (
          <button className="btn btn-primary" disabled={!ready} onClick={() => { setPhase('setup1'); }}>
            Pass to Player 2
          </button>
        ) : (
          <button className="btn btn-primary" disabled={!ready} onClick={startMatch}>
            Start match
          </button>
        )}
      >
        <TeamSelect
          key={activeSeat}
          myPicks={mySeatPicks}
          myLeader={mySeatLeader}
          opponentPicks={picks[activeSeat === 0 ? 1 : 0]}
          locked={false}
          onPick={onPick}
          onUnpick={onUnpick}
          onSetLeader={onSetLeader}
        />
      </DraftLayout>
    );
  }

  const nextName = viewerUserId === 'local0' ? 'Player 1' : 'Player 2';
  return (
    <div className="relative">
      {view && (
        <MatchView
          state={view}
          viewerUserId={viewerUserId}
          actions={actions}
          modeLabel="Hotseat"
          neutralVerdict
          selfLabel={viewerUserId === 'local0' ? 'Player 1' : 'Player 2'}
          onRematch={() => { setState(null); setPicks([[], []]); setLeaders([null, null]); setPhase('setup0'); }}
        />
      )}
      <AnimatePresence>
        {showPass && view && view.phase === 'active' && (
          <motion.div
            key="pass"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'var(--desk)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={`Pass the device to ${nextName}`}
          >
            <motion.div
              className="manila w-full max-w-sm p-6 sm:p-8 text-center"
              initial={{ transform: 'translateY(12px)' }}
              animate={{ transform: 'translateY(0px)' }}
              exit={{ transform: 'translateY(-8px)' }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            >
              <div className="mb-6 mt-2">
                <span
                  key={nextName}
                  className={`stamp stamp-in text-[2.4rem] ${viewerUserId === 'local0' ? 'stamp-blue' : ''}`}
                  style={{ ['--stamp-rot' as string]: '-5deg', animationDelay: '120ms' }}
                >
                  Eyes only
                </span>
              </div>
              <h2 className="t-stencil text-[2.4rem]">Pass to {nextName}</h2>
              <p className="t-typed text-[0.95rem] mt-2">It&apos;s your turn. Make sure the other player isn&apos;t looking.</p>
              <button autoFocus className="btn btn-ink w-full mt-6" onClick={() => { setShowPass(false); }}>
                I&apos;m {nextName}, continue
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function viewFromLocal(g: GameState): GameStateView {
  const curr = currentChampion(g);
  return {
    code: 'LOCAL',
    phase: g.phase,
    viewerIndex: curr?.ownerIndex ?? 0,
    currentChampionId: curr ? curr.id : null,
    board: g.board.map(row => row.map(cell => (cell ? { ...cell } : null))),
    champions: Object.values(g.champions).map(c => ({
      ...c,
      abilities: c.abilities.map(a => ({ ...a })),
      appliedEffects: c.appliedEffects.map(e => ({ ...e })),
    })),
    players: g.players.map((p, i) => ({
      userId: p.userId,
      username: p.name,
      connected: true,
      picks: p.teamIds.map(id => g.champions[id]?.name ?? ''),
      leader: p.leaderId ? g.champions[p.leaderId]?.name ?? null : null,
      ready: true,
      seatIndex: i as 0 | 1,
    })),
    turnOrder: [...g.turnOrder],
    firstLeaderAbilityUsed: g.firstLeaderAbilityUsed,
    secondLeaderAbilityUsed: g.secondLeaderAbilityUsed,
    winnerIndex: g.winnerIndex,
    endReason: g.endReason,
    events: [],
  };
}
