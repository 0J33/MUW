import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore.js';
import { getSocket } from '../net/socket.js';
import { C2S } from '@muw/shared';
import { setUsername, getUsername } from '../net/session.js';
import { SettingsCog } from '../components/Settings/SettingsCog.js';
import { OfflineNotice } from '../components/ui/OfflineNotice.js';
import { portraitUrl } from '../components/dossier/copy.js';
import { ArrowRightIcon } from '../components/icons/Icons.js';

const ROSTER = ['Captain America', 'Deadpool', 'Dr Strange', 'Electro', 'Ghost Rider', 'Hela', 'Hulk', 'Iceman', 'Ironman', 'Loki', 'Quicksilver', 'Spiderman', 'Thor', 'Venom', 'Yellow Jacket'];

export function Menu() {
  const me = useGameStore(s => s.me);
  const server = useGameStore(s => s.server);
  const navigate = useNavigate();
  const [username, setName] = useState(getUsername() || '');
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function ensureName(): string {
    const n = username.trim();
    if (!n) return 'Guest';
    setUsername(n);
    return n;
  }

  function onCreate() {
    const sock = getSocket();
    if (!sock || !me) return;
    setBusy(true);
    setError(null);
    const name = ensureName();
    sock.auth = { userId: me.userId, username: name };
    sock.emit(C2S.roomCreate, {}, (res: { ok: true; code: string } | { ok: false; error: string }) => {
      setBusy(false);
      if (res.ok) navigate(`/r/${res.code}`);
      else setError(res.error || 'Could not create a room.');
    });
  }

  function onJoin() {
    const sock = getSocket();
    const code = joinCode.trim().toUpperCase();
    if (!sock || !code || !me) return;
    setBusy(true);
    setError(null);
    const name = ensureName();
    sock.auth = { userId: me.userId, username: name };
    sock.emit(C2S.roomJoin, { code }, (res: { ok: true; code: string } | { ok: false; error: string }) => {
      setBusy(false);
      if (res.ok) navigate(`/r/${res.code}`);
      else setError(res.error || `No room called ${code}.`);
    });
  }

  const online = server === 'online' && !!me;

  return (
    <div className="h-dvh w-screen overflow-y-auto sheet-scroll pt-safe pb-safe px-safe">
      <div className="min-h-full max-w-[1180px] mx-auto flex flex-col px-1 sm:px-4 py-3 sm:py-6">
        <div className="flex justify-end"><SettingsCog /></div>

        <div className="flex-1 grid lg:grid-cols-[1.25fr_1fr] gap-6 lg:gap-10 items-center py-3 lg:py-4">
          {/* The folder cover */}
          <section className="relative pt-7">
            <span className="tab absolute left-5 top-0 h-7 w-40" aria-hidden />
            <div className="manila px-5 py-6 sm:px-9 sm:py-8">
              <h1 className="t-stencil text-[clamp(3.2rem,min(9.5vw,11vh),6.5rem)] leading-[0.86] tracking-[-0.005em]">
                Marvel<br />Ultimate<br />War
              </h1>
              <p className="t-typed text-[1rem] sm:text-[1.1rem] leading-snug mt-4 max-w-[34ch] font-bold">
                Turn-based tactics on a five by five map. Draft three champions, name a leader, knock out the other side.
              </p>

              <label className="block mt-5 max-w-[22rem]">
                <span className="t-label">Your name</span>
                <input
                  className="field"
                  value={username}
                  onChange={e => { setName(e.target.value); }}
                  onBlur={() => { if (username.trim()) setUsername(username); }}
                  maxLength={24}
                  placeholder="Guest"
                  autoComplete="nickname"
                  enterKeyHint="done"
                />
              </label>

              <ul className="mt-6 hidden sm:flex flex-wrap gap-1.5" aria-label="Roster">
                {ROSTER.map(n => (
                  <li key={n} title={n} className="w-10 h-10 sm:w-11 sm:h-11 rounded-[3px] flex items-center justify-center" style={{ background: 'var(--map)', boxShadow: 'inset 0 0 0 1px rgba(58,42,16,0.35)' }}>
                    <img src={portraitUrl(n)} alt={n} className="sprite w-[78%] h-[78%] object-contain" />
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Mode index: one divider sheet, a ruled row per mode. */}
          <nav className="paper on-paper overflow-hidden" aria-label="Game modes">
            <Link
              to="/ai"
              className="group manila !rounded-none !shadow-none flex items-center gap-4 p-4 sm:p-6 transition-transform duration-150 active:scale-[0.99]"
              style={{ transitionTimingFunction: 'var(--ease-out)' }}
            >
              <span className="min-w-0 flex-1">
                <span className="block t-stencil text-[2rem] sm:text-[2.6rem]">Versus Computer</span>
                <span className="block t-typed text-[0.9rem] leading-snug mt-1 max-w-[40ch]">Play solo. The computer drafts its own squad and takes its turns at a readable pace.</span>
              </span>
              <span className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center bg-ink text-paper transition-transform duration-200 group-hover:translate-x-1" style={{ transitionTimingFunction: 'var(--ease-out)' }}>
                <ArrowRightIcon size={20} />
              </span>
            </Link>
            <Link to="/local" className="block p-4 sm:px-6 sm:py-5 transition-colors duration-150 hover:bg-paper-2">
              <span className="flex items-baseline justify-between gap-3">
                <span className="t-stencil text-[1.7rem] sm:text-[2rem]">Hotseat</span>
                <span className="t-label text-ink-3">Two players</span>
              </span>
              <span className="block t-typed text-[0.9rem] leading-snug mt-1 text-ink-2 max-w-[44ch]">One device. The screen hides between turns so you can pass it over.</span>
            </Link>

            <section className="rule p-4 sm:px-6 sm:py-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="t-stencil text-[1.7rem] sm:text-[2rem]">Online</h2>
                <span className="t-label" style={{ color: online ? 'var(--heal)' : server === 'connecting' ? 'var(--ink-3)' : 'var(--foe)' }}>
                  {online ? 'Server up' : server === 'connecting' ? 'Checking server' : 'Unavailable'}
                </span>
              </div>
              {server === 'offline' ? (
                <div className="mt-2"><OfflineNotice compact /></div>
              ) : (
                <>
                  <p className="t-typed text-[0.9rem] leading-snug text-ink-2 mt-1">Create a room and share its code, or join a friend&apos;s.</p>
                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <button className="btn btn-ink sm:flex-1" onClick={onCreate} disabled={busy || !online}>
                      Create room
                    </button>
                    <form className="flex gap-2 sm:flex-1" onSubmit={(e) => { e.preventDefault(); onJoin(); }}>
                      <input
                        className="field !text-ink !border-ink uppercase tracking-[0.2em] min-w-0 flex-1"
                        value={joinCode}
                        onChange={e => { setJoinCode(e.target.value); }}
                        maxLength={6}
                        placeholder="CODE"
                        aria-label="Room code"
                        autoCapitalize="characters"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="go"
                      />
                      <button className="btn btn-paper shrink-0" disabled={busy || !online || !joinCode.trim()}>Join</button>
                    </form>
                  </div>
                  {error && <p className="t-typed text-[0.85rem] text-foe mt-2 font-bold" role="alert">{error}</p>}
                </>
              )}
            </section>
          </nav>
        </div>

        <footer className="t-typed text-[0.78rem] text-chalk-3 text-center pb-2">
          Based on Marvel Ultimate War by 0J33. Characters and likenesses belong to their respective owners.
        </footer>
      </div>
    </div>
  );
}
