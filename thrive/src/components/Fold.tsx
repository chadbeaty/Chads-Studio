/** A quiet tap-to-open row: the detail is there, but not in your face. Built on <details>, so it works without JS. */
export function Fold({ title, hint, children, open = false, id }: { title: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode; open?: boolean; id?: string }) {
  return (
    <details className="fold group" open={open} id={id}>
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 py-3">
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-[1.12rem] leading-tight font-semibold">{title}</span>
          {hint && <span className="t-meta mt-0.5 block">{hint}</span>}
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-dust transition-transform group-open:rotate-90" aria-hidden>
          <path d="M9 5l7 7-7 7" />
        </svg>
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

/** A stack of folds separated by hairlines. */
export function Folds({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`divide-y divide-rule border-y border-rule ${className}`}>{children}</div>;
}
