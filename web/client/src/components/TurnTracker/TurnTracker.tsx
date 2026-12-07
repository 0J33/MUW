import type { ChampionInstance } from '@muw/shared';
import { portraitUrl } from '../dossier/copy.js';
import { StarIcon } from '../icons/Icons.js';

// Turn order as one ruled line of stations: the current stop is lit, the
// rest follow in order. Side colour is the ring; leader carries a star.
export function TurnTracker({
  turnOrder, champions, currentId, leaderIds, viewerIndex,
}: {
  turnOrder: string[];
  champions: ChampionInstance[];
  currentId: string | null;
  leaderIds?: Set<string>;
  viewerIndex: 0 | 1;
}) {
  const byId = new Map<string, ChampionInstance>();
  for (const c of champions) byId.set(c.id, c);
  return (
    <ol className="stations flex flex-col gap-2" aria-label="Turn order">
      {turnOrder.map((id, i) => {
        const c = byId.get(id);
        if (!c) return null;
        const now = id === currentId;
        const side = c.ownerIndex === viewerIndex ? 'var(--friend)' : 'var(--foe)';
        return (
          <li key={id} className="relative flex items-center gap-2.5 min-w-0">
            <span className="station-dot" data-now={now} style={{ ['--side' as string]: side }}>
              <img src={portraitUrl(c.name)} alt="" className="sprite w-[70%] h-[70%] object-contain" />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate font-ui text-[0.8125rem] leading-tight ${now ? 'font-bold text-chalk' : 'text-chalk-2'}`}>
                {c.name}
                {leaderIds?.has(id) && <span className="inline-block align-[-1px] ml-1 text-gold"><StarIcon size={11} /></span>}
              </span>
              <span className="t-label text-[0.625rem]" style={{ color: now ? 'var(--manila)' : 'var(--chalk-3)' }}>
                {now ? 'Now' : i === 1 ? 'Next' : `In ${i}`}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
