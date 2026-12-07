import { AnimatePresence, motion } from 'framer-motion';
import { TEAM_SIZE } from '@muw/shared';
import { SettingsCog } from '../Settings/SettingsCog.js';
import { portraitUrl } from '../dossier/copy.js';
import { ArrowLeftIcon, StarIcon } from '../icons/Icons.js';

// Shared frame for every draft (AI, hotseat, online lobby): a header, the
// roster in the middle, and a squad tray pinned to the bottom that always
// holds the next action, so it is reachable on a phone without scrolling.
export function DraftLayout({
  title, subtitle, onBack, backLabel = 'Menu', picks, leader, status, action, aside, children, accent,
}: {
  title: string;
  subtitle?: React.ReactNode;
  onBack: () => void;
  backLabel?: string;
  picks: string[];
  leader: string | null;
  status: string;
  action: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
  accent?: 'friend' | 'foe';
}) {
  return (
    <div className="h-dvh w-screen flex flex-col overflow-hidden pt-safe px-safe">
      <header className="flex items-center gap-3 py-2 shrink-0">
        <button className="btn btn-ghost btn-sm shrink-0" onClick={onBack}>
          <ArrowLeftIcon size={16} /> {backLabel}
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="t-arcade text-[0.75rem] sm:text-[1.125rem] leading-[1.4]" style={accent ? { color: `var(--${accent})` } : undefined}>{title}</h1>
          {subtitle && <p className="t-crt text-[1.15rem] text-fg-2 truncate mt-0.5">{subtitle}</p>}
        </div>
        <SettingsCog />
      </header>

      <div className="flex-1 min-h-0 flex gap-4">
        <div className="flex-1 min-w-0 min-h-0">{children}</div>
        {aside && <aside className="hidden lg:flex w-[300px] shrink-0 flex-col pb-3">{aside}</aside>}
      </div>

      <footer className="shrink-0 pb-safe pt-2">
        {aside && <div className="lg:hidden mb-2">{aside}</div>}
        <p className="sm:hidden t-crt text-[1.15rem] leading-none text-fg-2 px-1 pb-2" role="status">{status}</p>
        <div className="bezel p-2 sm:p-2.5 flex items-center gap-2 sm:gap-3">
          <ol className="flex gap-1.5 shrink-0" aria-label="Your squad">
            {Array.from({ length: TEAM_SIZE }).map((_, i) => {
              const name = picks[i];
              return (
                <li key={i} className="relative w-11 h-11 sm:w-12 sm:h-12 overflow-hidden" style={{ background: name ? 'var(--tile)' : 'transparent', boxShadow: name ? 'inset 0 0 0 2px var(--friend)' : 'inset 0 0 0 2px var(--panel-line)' }}>
                  <AnimatePresence initial={false}>
                    {name && (
                      <motion.img
                        key={name}
                        src={portraitUrl(name)}
                        alt={name}
                        className="sprite absolute inset-[4px] w-[calc(100%-8px)] h-[calc(100%-8px)] object-contain"
                        initial={{ opacity: 0, transform: 'scale(0.9)' }}
                        animate={{ opacity: 1, transform: 'scale(1)' }}
                        exit={{ opacity: 0, transform: 'scale(0.9)' }}
                        transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                      />
                    )}
                  </AnimatePresence>
                  {name && name === leader && (
                    <span className="absolute top-0.5 right-0.5 text-gold drop-shadow-[1px_1px_0_#000]" aria-label="Leader"><StarIcon size={12} /></span>
                  )}
                  {!name && <span className="absolute inset-0 flex items-center justify-center t-tag text-fg-3" aria-hidden>{i + 1}</span>}
                </li>
              );
            })}
          </ol>
          <p className="hidden sm:block flex-1 min-w-0 t-crt text-[1.3rem] leading-none text-fg-2">{status}</p>
          <div className="flex-1 sm:hidden" />
          <div className="shrink-0 flex gap-2">{action}</div>
        </div>
      </footer>
    </div>
  );
}
