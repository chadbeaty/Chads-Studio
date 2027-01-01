/** One row of the home page's details: a name and a short answer, and the rest only if you tap it. */
export function Fold({ name, line, track, children }: { name: string; line: string; track: string; children: React.ReactNode }) {
  return (
    <details className="fold">
      <summary data-track={track}>
        <h3>{name}</h3>
        <span>{line}</span>
      </summary>
      <div>{children}</div>
    </details>
  );
}
