import { FAQ } from "@/content/faq";

export function Faq({ groups = FAQ }: { groups?: typeof FAQ }) {
  return (
    <div className="faq">
      {groups.map((g, i) => (
        <section key={g.group}>
          <h3>{g.group}</h3>
          <div>
            {g.items.map((f, j) => (
              <details key={f.q} open={i === 0 && j === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
