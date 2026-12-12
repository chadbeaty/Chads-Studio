/* Hand-drawn line icons for the trade: clipboard, hang tag, thread spool, index card, ledger, gauge. */
const P: Record<string, React.ReactNode> = {
  today: (<><rect x="5" y="4" width="14" height="17" rx="1.5" /><path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 13.5h7M8.5 17h4" /></>),
  products: (<><path d="M4 9.5 9.5 4H20v16H9.5L4 14.5z" /><circle cx="9" cy="12" r="1.6" /><path d="M13 9h4M13 12h4M13 15h3" /></>),
  sourcing: (<><path d="M7 4h10M7 20h10" /><path d="M8 4c0 3 1 4 1 8s-1 5-1 8M16 4c0 3-1 4-1 8s1 5 1 8" /><path d="M9.3 8h5.4M9 12h6M9.3 16h5.4" /></>),
  studio: (<><rect x="3.5" y="6" width="17" height="13" rx="1" /><path d="M6.5 6V4M17.5 6V4M7 10.5h10M7 14h6" /></>),
  numbers: (<><path d="M5 3.5h14v17H5z" /><path d="M5 8h14M10 3.5v17M13 11.5h4M13 14.5h4M13 17.5h2.5" /></>),
  settings: (<><path d="M4.5 16a8 8 0 1 1 15 0" /><path d="M12 16l4-5" /><circle cx="12" cy="16" r="1.3" /><path d="M4 19.5h16" /></>),
};

export default function Icon({ name, size = 20 }: { name: keyof typeof P | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  );
}

export function TagMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 10 8.5 4.5H21v15H8.5L3 14z" fill="#c59b6a" />
      <circle cx="8" cy="12" r="1.8" fill="#1a372f" />
      <path d="M6.3 12C4 12 2.5 9 1 7.5" stroke="#efe8cf" strokeWidth="1.1" fill="none" />
    </svg>
  );
}
