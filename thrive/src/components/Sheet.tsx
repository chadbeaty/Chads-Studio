"use client";
import { useEffect, useRef } from "react";

/** A bottom sheet built on <dialog> (focus trap and Escape for free). */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="safe-bottom m-0 mt-auto w-full max-w-none rounded-t-[20px] border-t border-rule bg-paper p-0 text-graphite backdrop:bg-graphite/30 sm:mx-auto sm:max-w-xl"
    >
      <div className="px-5 pt-3 pb-4">
        <div aria-hidden className="mx-auto mb-4 h-1 w-10 rounded-full bg-rule" />
        <h2 className="t-section mb-3">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
