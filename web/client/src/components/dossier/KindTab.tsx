import { KIND_LABEL, KIND_TAB } from './copy.js';

// A champion's type as a coloured file tab.
export function KindTab({ kind, short, className }: { kind: string; short?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center t-label text-[0.6rem] leading-none px-1.5 py-[3px] rounded-[2px] text-white ${className ?? ''}`}
      style={{ background: KIND_TAB[kind] ?? 'var(--ink)' }}
    >
      {short ? kind : KIND_LABEL[kind]}
    </span>
  );
}
