import type { ChampionInstance } from '@muw/shared';
import { portraitUrl } from '../dossier/copy.js';
import { StarIcon } from '../icons/Icons.js';

// Turn order as one ruled line of stations: the current stop is lit, the
// rest follow in order. Side colour is the ring; leader carries a star.
export function TurnTracker({
  turnOrder, champions, currentId, leaderIds, viewerIndex, sideOf,
}: {
  turnOrder: string[];
  champions: ChampionInstance[];
  currentId: string | null;
  leaderIds?: Set<string>;
  viewerIndex: 0 | 1;
  sideOf?: (ownerIndex: 0 | 1) => 'friend' | 'foe';
}) {
  const byId = new Map<string, ChampionInstance>();
  for (const c of champions) byId.set(c.id, c);
  return (
    <ol className="stations flex flex-col gap-2" aria-label="Turn order">
      {turnOrder.map((id, i) => {
        const c = byId.get(id);
        if (!c) return null;
        const now = id === currentId;
        const side = `var(--${sideOf ? sideOf(c.ownerIndex) : c.ownerIndex === viewerIndex ? 'friend' : 'foe'})`;
        return (
          <li key={id} className="relative flex items-center gap-2.5 min-w-0">
            <span className="station-dot" data-now={now} style={{ ['--side' as string]: side }}>
              <img src={portraitUrl(c.name)} alt="" className="sprite w-[19px] h-[18px] object-contain" />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate t-crt text-[1.25rem] leading-none ${now ? 'text-fg' : 'text-fg-2'}`}>
                {c.name}
                {leaderIds?.has(id) && <span className="inline-block align-[-1px] ml-1 text-gold"><StarIcon size={12} /></span>}
              </span>
              <span className="t-tag mt-1 block" style={{ color: now ? 'var(--gold)' : 'var(--fg-3)' }}>
                {now ? 'Now' : i === 1 ? 'Next' : `In ${i}`}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
