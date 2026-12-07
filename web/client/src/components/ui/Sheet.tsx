import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'framer-motion';
import { CloseIcon } from '../icons/Icons.js';

// Bottom sheet. Slides up from the bottom edge and leaves the same way;
// drag the handle down to dismiss (a quick flick is enough, no distance
// threshold required). Content scrolls inside without chaining to the page.
export function Sheet({ open, onClose, title, children }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const controls = useDragControls();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', onKey, true);
    return () => { window.removeEventListener('keydown', onKey, true); prev?.focus?.(); };
  }, [open, onClose]);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.y > 120 || info.velocity.y > 500) onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className="relative w-full max-w-lg max-h-[88dvh] flex flex-col outline-none"
            style={{ background: 'var(--screen)', boxShadow: '0 -12px 40px -10px rgba(0,0,0,0.8)', border: '2px solid #000', outline: '2px solid var(--panel-line)', outlineOffset: '-4px' }}
            // y (not a transform string) because drag drives the same value.
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'tween', duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            drag="y"
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.9 }}
            onDragEnd={onDragEnd}
          >
            <div
              className="shrink-0 pt-2 pb-1 px-4 cursor-grab active:cursor-grabbing"
              style={{ touchAction: 'none' }}
              onPointerDown={(e) => { controls.start(e); }}
            >
              <div className="mx-auto w-10 h-1.5 bg-panel-hi" aria-hidden />
              <div className="flex items-center justify-between mt-1">
                <h2 className="sr-only">{title}</h2>
                <span aria-hidden />
                <button className="btn btn-ghost btn-icon !border-0" onPointerDown={(e) => { e.stopPropagation(); }} onClick={onClose} aria-label="Close">
                  <CloseIcon size={18} />
                </button>
              </div>
            </div>
            <div className="sheet-scroll px-4 pb-safe">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
