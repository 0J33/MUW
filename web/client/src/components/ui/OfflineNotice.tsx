import { Link } from 'react-router-dom';
import { useGameStore } from '../../store/gameStore.js';
import { RefreshIcon, SignalOffIcon } from '../icons/Icons.js';

// The honest state for online play while the API host is unreachable:
// an "out of order" sign, what still works, and a retry.
export function OfflineNotice({ compact }: { compact?: boolean }) {
  const server = useGameStore(s => s.server);
  const retry = useGameStore(s => s.retryServer);
  return (
    <div className={compact ? '' : 'panel p-4'} role="status">
      <div className="flex items-start gap-3">
        <span className="pstamp text-[0.5rem] shrink-0 mt-1">Offline</span>
        <div className="min-w-0">
          <p className="t-crt text-[1.35rem] text-fg leading-[1.05]">Online play is unavailable right now.</p>
          <p className="t-crt text-[1.2rem] text-fg-2 leading-[1.1] mt-1">
            The game server is being moved. Vs CPU and Hotseat work as normal.
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn btn-sm" onClick={retry} disabled={server === 'connecting'}>
          <RefreshIcon size={14} className={server === 'connecting' ? 'motion-safe:animate-spin' : ''} />
          {server === 'connecting' ? 'Checking' : 'Try again'}
        </button>
        {!compact && (
          <>
            <Link to="/ai" className="btn btn-sm btn-primary">Vs CPU</Link>
            <Link to="/local" className="btn btn-sm">Hotseat</Link>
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
        <Link to="/" className="t-arcade marquee-sm text-[1rem]">MUW</Link>
        <h1 className="t-arcade text-[1.125rem] sm:text-[1.5rem] mt-6 mb-3 flex items-center gap-3 leading-[1.4]"><SignalOffIcon size={24} />Room {code}</h1>
        <p className="t-crt text-[1.3rem] text-fg-2 mb-5">This room lives on the online server, which can&apos;t be reached.</p>
        <OfflineNotice />
      </div>
    </div>
  );
}
