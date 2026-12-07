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

// Attract mode: marquee logo, PRESS START, the mode list, the roster.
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
      <div className="min-h-full max-w-[1120px] mx-auto flex flex-col px-1 sm:px-4 py-3 sm:py-5">
        <div className="flex items-center justify-between">
          <span className="t-tag text-fg-3">Free play</span>
          <SettingsCog />
        </div>

        <div className="flex-1 grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-12 items-center py-4">
          {/* Marquee */}
          <section className="text-center lg:text-left">
            <h1 className="t-arcade marquee text-[clamp(2.5rem,7.4vw,5rem)] leading-[1.05]">Marvel</h1>
            <p className="t-arcade text-fg text-[clamp(1rem,3vw,2rem)] mt-3 sm:mt-4" style={{ textShadow: '0 3px 0 var(--red)' }}>Ultimate War</p>
            <p className="t-crt text-fg-2 text-[1.35rem] sm:text-[1.5rem] mt-5 max-w-[34ch] mx-auto lg:mx-0">
              Turn-based tactics on a 5×5 grid. Pick three fighters, crown a leader, knock out the other side.
            </p>
            <p className="t-arcade text-[0.75rem] sm:text-[1rem] text-gold mt-6 blink" aria-hidden>Press start</p>

            <ul className="mt-6 sm:mt-7 flex flex-wrap justify-center lg:justify-start gap-1.5 sm:gap-2 max-w-[360px] sm:max-w-none mx-auto lg:mx-0" aria-label="Roster">
              {ROSTER.map(n => (
                <li key={n} title={n} className="w-[42px] h-[42px] sm:w-12 sm:h-12 flex items-center justify-center bg-screen" style={{ boxShadow: 'inset 0 0 0 2px var(--panel-line)' }}>
                  <img src={portraitUrl(n)} alt={n} className="sprite w-[38px] h-[36px] object-contain" />
                </li>
              ))}
            </ul>
          </section>

          {/* Mode select */}
          <nav className="flex flex-col gap-4" aria-label="Game modes">
            <Link to="/ai" className="group panel-hi flex items-center gap-4 p-4 sm:p-5 transition-transform duration-100 active:translate-y-[2px]" style={{ transitionTimingFunction: 'var(--ease-out)' }}>
              <span className="min-w-0 flex-1">
                <span className="block t-arcade text-[1rem] sm:text-[1.375rem] leading-[1.4]">1 Player <span className="text-gold">vs CPU</span></span>
                <span className="block t-crt text-fg-2 text-[1.25rem] mt-2">The computer picks its own team and plays at a pace you can follow.</span>
              </span>
              <span className="w-12 h-12 shrink-0 flex items-center justify-center bg-gold text-screen border-2 border-black transition-transform duration-150 group-hover:translate-x-1" style={{ boxShadow: '0 3px 0 #000' }}>
                <ArrowRightIcon size={20} />
              </span>
            </Link>

            <Link to="/local" className="panel block p-4 sm:p-5 transition-transform duration-100 active:translate-y-[2px]">
              <span className="block t-arcade text-[0.875rem] sm:text-[1.125rem] leading-[1.4]">2 Players <span className="text-friend">Hotseat</span></span>
              <span className="block t-crt text-fg-2 text-[1.25rem] mt-2">One device. The screen hides between turns so you can pass it over.</span>
            </Link>

            <section className="panel p-4 sm:p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="t-arcade text-[0.875rem] sm:text-[1.125rem] leading-[1.4]">Online <span className="text-foe">Versus</span></h2>
                <span className="t-tag" style={{ color: online ? 'var(--heal)' : server === 'connecting' ? 'var(--fg-3)' : 'var(--foe)' }}>
                  {online ? 'Server up' : server === 'connecting' ? 'Connecting' : 'Out of order'}
                </span>
              </div>
              {server === 'offline' ? (
                <div className="mt-3"><OfflineNotice compact /></div>
              ) : (
                <>
                  <label className="block mt-3">
                    <span className="t-tag text-fg-3">Enter name</span>
                    <input
                      className="field mt-1.5"
                      value={username}
                      onChange={e => { setName(e.target.value); }}
                      onBlur={() => { if (username.trim()) setUsername(username); }}
                      maxLength={24}
                      placeholder="GUEST"
                      autoComplete="nickname"
                      enterKeyHint="done"
                    />
                  </label>
                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <button className="btn btn-primary sm:flex-1" onClick={onCreate} disabled={busy || !online}>Create room</button>
                    <form className="flex gap-2 sm:flex-1" onSubmit={(e) => { e.preventDefault(); onJoin(); }}>
                      <input
                        className="field uppercase tracking-[0.2em] min-w-0 flex-1"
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
                      <button className="btn shrink-0" disabled={busy || !online || !joinCode.trim()}>Join</button>
                    </form>
                  </div>
                  {error && <p className="t-crt text-[1.2rem] text-foe mt-2" role="alert">{error}</p>}
                </>
              )}
            </section>
          </nav>
        </div>

        <footer className="t-crt text-[1.05rem] text-fg-3 text-center pb-1">
          Based on Marvel Ultimate War by 0J33. Characters and likenesses belong to their respective owners.
        </footer>
      </div>
    </div>
  );
}
