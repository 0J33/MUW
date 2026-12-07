import { Link } from 'react-router-dom';
import { useGameStore } from '../../store/gameStore.js';
import { RefreshIcon, SignalOffIcon } from '../icons/Icons.js';

// The honest state for online play while the API host is unreachable.
export function OfflineNotice({ compact }: { compact?: boolean }) {
  const server = useGameStore(s => s.server);
  const retry = useGameStore(s => s.retryServer);
  return (
    <div className={compact ? '' : 'paper on-paper p-4'} role="status">
      <div className="flex items-start gap-3">
        <span className="stamp text-[0.95rem] shrink-0 mt-0.5" style={{ ['--stamp-rot' as string]: '-5deg' }}>Offline</span>
        <div className="min-w-0">
          <p className="font-ui font-bold leading-snug">Online play is unavailable right now.</p>
          <p className="t-typed text-[0.85rem] leading-snug mt-1 opacity-85">
            The game server is being moved. Versus Computer and Hotseat work as normal.
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          className="btn btn-sm btn-paper"
          onClick={retry}
          disabled={server === 'connecting'}
          style={compact ? { ['--btn-fg' as string]: 'var(--manila-ink)', ['--btn-edge' as string]: 'rgba(58,42,16,0.45)' } : undefined}
        >
          <RefreshIcon size={14} className={server === 'connecting' ? 'motion-safe:animate-spin' : ''} />
          {server === 'connecting' ? 'Checking' : 'Try again'}
        </button>
        {!compact && (
          <>
            <Link to="/ai" className="btn btn-sm btn-ink">Versus Computer</Link>
            <Link to="/local" className="btn btn-sm btn-paper">Hotseat</Link>
          </>
        )}
      </div>
    </div>
  );
}

// Full-screen version for the online routes (/r/:code and /r/:code/play).
export function OnlineUnavailableScreen({ code }: { code?: string }) {
  return (
    <div className="h-dvh w-screen flex items-center justify-center p-4 pt-safe pb-safe">
      <div className="w-full max-w-md">
        <Link to="/" className="t-stencil text-manila text-[1.5rem]">MUW</Link>
        <h1 className="t-stencil text-[2.4rem] mt-4 mb-1 flex items-center gap-3"><SignalOffIcon size={28} />Room {code}</h1>
        <p className="t-typed text-chalk-2 mb-4">This room lives on the online server, which can&apos;t be reached.</p>
        <OfflineNotice />
      </div>
    </div>
  );
}
