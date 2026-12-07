import { KIND_LABEL, KIND_TAB } from './copy.js';

// A champion's type as a coloured pixel tag.
export function KindTab({ kind, short, className }: { kind: string; short?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center t-tag leading-none px-1.5 py-[4px] text-black ${className ?? ''}`}
      style={{ background: KIND_TAB[kind] ?? 'var(--fg)', boxShadow: '0 0 0 2px #000' }}
    >
      {short ? kind : KIND_LABEL[kind]}
    </span>
  );
}
