/** The pause sign: two upright videos, side by side. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 16" aria-hidden="true" focusable="false">
      <rect width="9" height="16" rx="1.4" />
      <rect x="13" width="9" height="16" rx="1.4" />
    </svg>
  );
}
