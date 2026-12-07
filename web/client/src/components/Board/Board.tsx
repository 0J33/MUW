import type { ChampionInstance, Direction, GameStateView } from '@muw/shared';
import { KIND_TAB, portraitUrl } from '../dossier/copy.js';
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, CloseIcon, StarIcon } from '../icons/Icons.js';

type VisualDir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type FxKind = 'damage' | 'heal' | 'cc';
export interface BoardFx {
  // Per-champion one-shot wash + shake, re-keyed on every event.
  washes: Record<string, { key: number; kind: FxKind }>;
  floaters: Array<{ key: number; x: number; y: number; delta: number }>;
  // Champions knocked out this tick: drawn one last time under a K.O. stamp.
  ghosts: Array<{ key: number; champ: ChampionInstance }>;
}

export interface BoardProps {
  state: GameStateView;
  viewerIndex: 0 | 1;
  selectableCells?: Set<string>; // "x,y" engine keys of valid targets
  onCellClick?: (x: number, y: number) => void;
  onUnitClick?: (champ: ChampionInstance) => void;
  onUnitHover?: (champ: ChampionInstance | null) => void;
  // Arrow tabs around the current champion. Each arrow reports the engine
  // direction (remapped for the viewer's seat). Arrows whose engine
  // direction is not in validEngineDirs are not rendered.
  directionPicker?: {
    championId: string;
    onPick: (engineDir: Direction) => void;
    onCancel: () => void;
    validEngineDirs?: Set<Direction>;
  } | null;
  leaderIds?: Set<string>;
  fx: BoardFx;
}

const COVER_IMG = '/assets/metal box 3.png';
const COLS = ['A', 'B', 'C', 'D', 'E'];

export function Board({
  state, viewerIndex, selectableCells, onCellClick, onUnitClick, onUnitHover, directionPicker, leaderIds, fx,
}: BoardProps) {
  const currentId = state.currentChampionId;
  // The viewer's team sits at the bottom. Player 0 lives at engine x=0, so
  // for viewer 0 engine row x renders at visual row 4-x.
  const renderRow = (x: number) => (viewerIndex === 0 ? 4 - x : x);
  const visualToEngine: Record<VisualDir, Direction> = viewerIndex === 0
    ? { UP: 'UP', DOWN: 'DOWN', LEFT: 'LEFT', RIGHT: 'RIGHT' }
    : { UP: 'DOWN', DOWN: 'UP', LEFT: 'LEFT', RIGHT: 'RIGHT' };

  const cells: Array<{ x: number; y: number; r: number }> = [];
  for (let r = 0; r < 5; r++) {
    const x = viewerIndex === 0 ? 4 - r : r;
    for (let y = 0; y < 5; y++) cells.push({ x, y, r });
  }

  const pickerChamp = directionPicker ? state.champions.find(c => c.id === directionPicker.championId) ?? null : null;
  const targeting = !!selectableCells && selectableCells.size > 0;

  return (
    <div className="mapsheet w-full h-full p-[4.5%] select-none" role="grid" aria-label="Battle map, 5 by 5">
      {/* Coordinates, like a printed field map. */}
      <div className="absolute inset-x-[4.5%] top-[1%] h-[3.5%] grid grid-cols-5 pointer-events-none" aria-hidden>
        {COLS.map(c => <span key={c} className="t-label text-ink-3 flex items-center justify-center text-[clamp(0.5rem,1.4vmin,0.7rem)]">{c}</span>)}
      </div>
      <div className="absolute inset-y-[4.5%] left-[1%] w-[3.5%] grid grid-rows-5 pointer-events-none" aria-hidden>
        {[0, 1, 2, 3, 4].map(r => <span key={r} className="t-label text-ink-3 flex items-center justify-center text-[clamp(0.5rem,1.4vmin,0.7rem)]">{5 - r}</span>)}
      </div>

      <div className="relative w-full h-full" style={{ boxShadow: 'inset 0 0 0 1.5px var(--map-strong)' }}>
        {/* Fold line between the two halves: your side below, theirs above. */}
        <div aria-hidden className="absolute inset-x-0 top-1/2 h-0 border-t border-dashed border-map-strong/70 pointer-events-none z-[1]" />

        <div className="map-grid">
          {cells.map(({ x, y, r }) => {
            const cell = state.board[x]?.[y] ?? null;
            const key = `${x},${y}`;
            const isTarget = !!selectableCells?.has(key);
            return (
              <div
                key={key}
                role="gridcell"
                className="map-cell"
                data-row={r}
                data-col={y}
                data-target={isTarget}
                onClick={() => onCellClick?.(x, y)}
                aria-label={`${COLS[y]}${5 - r}${isTarget ? ', target' : ''}`}
              >
                {cell?.type === 'cover' && (
                  <div className="absolute inset-[10%] flex flex-col items-center justify-center pointer-events-none">
                    <img src={COVER_IMG} alt="Cover" className="sprite w-[78%] h-[66%] object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]" />
                    <span className="t-typed font-bold text-[clamp(0.55rem,1.5vmin,0.8rem)] leading-none mt-[4%] px-1 bg-paper/85 rounded-[2px]">{cell.hp}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Units travel by transform across the grid. */}
        {state.champions.map(c => {
          const r = renderRow(c.x);
          const wash = fx.washes[c.id];
          const isCurrent = c.id === currentId;
          const side = c.ownerIndex === viewerIndex ? 'friend' : 'foe';
          return (
            <div
              key={c.id}
              className="unit z-[2]"
              style={{ transform: `translate(${c.y * 100}%, ${r * 100}%)`, zIndex: isCurrent ? 3 : 2 }}
            >
              <div key={wash?.kind === 'damage' ? wash.key : 'still'} className={`w-full h-full ${wash?.kind === 'damage' ? 'unit-hit' : ''}`}>
                <Chit
                  champ={c}
                  side={side}
                  active={isCurrent}
                  leader={!!leaderIds?.has(c.id)}
                  targetable={targeting && !!selectableCells?.has(`${c.x},${c.y}`)}
                  wash={wash}
                  onClick={() => {
                    if (targeting) onCellClick?.(c.x, c.y);
                    else onUnitClick?.(c);
                  }}
                  onHover={onUnitHover}
                />
              </div>
            </div>
          );
        })}

        {fx.ghosts.map(g => (
          <div
            key={`ghost-${g.key}`}
            className="unit z-[4] pointer-events-none"
            style={{ transform: `translate(${g.champ.y * 100}%, ${renderRow(g.champ.x) * 100}%)`, transition: 'none' }}
          >
            <div className="w-full h-full" style={{ animation: 'flashOut 500ms var(--ease-out) 700ms forwards' }}>
              <Chit champ={{ ...g.champ, currentHP: 0 }} side={g.champ.ownerIndex === viewerIndex ? 'friend' : 'foe'} active={false} leader={false} targetable={false} />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="stamp stamp-in text-[clamp(0.9rem,3.6vmin,1.9rem)] bg-paper/80" style={{ ['--stamp-rot' as string]: '-12deg' }}>K.O.</span>
              </div>
            </div>
          </div>
        ))}

        {fx.floaters.map(f => (
          <div
            key={`f-${f.key}`}
            className="floater"
            style={{
              left: `${(f.y + 0.5) * 20}%`,
              top: `${(renderRow(f.x) + 0.5) * 20}%`,
              color: f.delta < 0 ? 'var(--foe)' : 'var(--heal)',
            }}
          >
            {f.delta > 0 ? `+${f.delta}` : f.delta}
          </div>
        ))}

        {pickerChamp && directionPicker && (
          <DirectionPicker
            row={renderRow(pickerChamp.x)}
            col={pickerChamp.y}
            onPick={(v) => { directionPicker.onPick(visualToEngine[v]); }}
            onCancel={directionPicker.onCancel}
            valid={directionPicker.validEngineDirs && new Set(
              (Object.keys(visualToEngine) as VisualDir[]).filter(v => directionPicker.validEngineDirs!.has(visualToEngine[v])),
            )}
          />
        )}
      </div>
    </div>
  );
}

function Chit({ champ, side, active, leader, targetable, wash, onClick, onHover }: {
  champ: ChampionInstance;
  side: 'friend' | 'foe';
  active: boolean;
  leader: boolean;
  targetable: boolean;
  wash?: { key: number; kind: FxKind };
  onClick?: () => void;
  onHover?: (c: ChampionInstance | null) => void;
}) {
  const pct = Math.max(0, Math.min(1, champ.currentHP / champ.maxHP));
  const buffs = champ.appliedEffects.filter(e => e.type === 'BUFF').length;
  const debuffs = champ.appliedEffects.length - buffs;
  const label = `${champ.name}, ${side === 'friend' ? 'your team' : 'enemy'}${leader ? ', leader' : ''}, ${champ.currentHP} of ${champ.maxHP} health, ${champ.currentActionPoints} action points`;
  return (
    <button
      type="button"
      className="chit block"
      data-side={side}
      data-active={active}
      onClick={onClick}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') onHover?.(champ); }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') onHover?.(null); }}
      aria-label={label}
      style={targetable ? { outline: '2px dashed var(--foe)', outlineOffset: 2, cursor: 'crosshair' } : undefined}
    >
      <span className="chit-band">
        <span className="flex items-center gap-[0.2em] t-label text-[clamp(0.45rem,1.3vmin,0.68rem)] leading-none">
          {leader && <span className="text-gold"><StarIcon size={10} /></span>}
          <span className="px-[0.3em] py-[0.15em] rounded-[2px] leading-none" style={{ background: KIND_TAB[champ.kind], boxShadow: '0 0 0 1px rgba(255,255,255,0.35)' }}>{champ.kind}</span>
        </span>
        <span className="t-typed font-bold text-[clamp(0.5rem,1.4vmin,0.75rem)] leading-none">{champ.currentActionPoints}<span className="opacity-70">AP</span></span>
      </span>
      <span className="chit-photo">
        <img src={portraitUrl(champ.name)} alt="" className="sprite" draggable={false} />
      </span>
      {(buffs > 0 || debuffs > 0) && (
        <span className="absolute right-[5%] bottom-[18%] flex gap-[2px]" aria-hidden>
          {Array.from({ length: Math.min(buffs, 3) }).map((_, i) => <i key={`b${i}`} className="block w-[6px] h-[6px] rounded-full bg-heal ring-1 ring-paper" />)}
          {Array.from({ length: Math.min(debuffs, 3) }).map((_, i) => <i key={`d${i}`} className="block w-[6px] h-[6px] rounded-full bg-foe ring-1 ring-paper" />)}
        </span>
      )}
      <span className="chit-hp" data-low={pct < 0.3}>
        <i style={{ transform: `scaleX(${pct})` }} />
      </span>
      {wash && (
        <span
          key={wash.key}
          className="fx-wash"
          style={{ background: wash.kind === 'damage' ? 'rgba(192,52,43,0.55)' : wash.kind === 'heal' ? 'rgba(44,122,75,0.45)' : 'rgba(106,68,174,0.45)' }}
        />
      )}
    </button>
  );
}

function DirectionPicker({ row, col, onPick, onCancel, valid }: {
  row: number;
  col: number;
  onPick: (dir: VisualDir) => void;
  onCancel: () => void;
  valid?: Set<VisualDir>;
}) {
  const cx = (col + 0.5) * 20;
  const cy = (row + 0.5) * 20;
  const off = 15;
  const at = (dx: number, dy: number): React.CSSProperties => ({ left: `${cx + dx}%`, top: `${cy + dy}%` });
  const show = (d: VisualDir) => !valid || valid.has(d);
  const none = valid && valid.size === 0;
  return (
    <>
      {show('UP') && <button type="button" onClick={() => { onPick('UP'); }} style={at(0, -off)} className="dir-btn" aria-label="Up"><ArrowUpIcon size={20} /></button>}
      {show('DOWN') && <button type="button" onClick={() => { onPick('DOWN'); }} style={at(0, off)} className="dir-btn" aria-label="Down"><ArrowDownIcon size={20} /></button>}
      {show('LEFT') && <button type="button" onClick={() => { onPick('LEFT'); }} style={at(-off, 0)} className="dir-btn" aria-label="Left"><ArrowLeftIcon size={20} /></button>}
      {show('RIGHT') && <button type="button" onClick={() => { onPick('RIGHT'); }} style={at(off, 0)} className="dir-btn" aria-label="Right"><ArrowRightIcon size={20} /></button>}
      <button type="button" onClick={onCancel} style={at(0, 0)} className="dir-btn dir-cancel" aria-label={none ? 'No valid direction, cancel' : 'Cancel'}>
        <CloseIcon size={16} />
      </button>
    </>
  );
}
