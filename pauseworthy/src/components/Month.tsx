// Where each part of a month sits on the track, in percent.
const PARTS = [
  { from: 0, to: 24, name: "We look", when: "Week one", text: "What your competitors started, stopped and kept since last month. And how your last batch did." },
  { from: 17, to: 45, name: "We write", when: "Weeks one and two", text: "New ideas, scripted. You approve every one before anything gets made." },
  { from: 38, to: 88, name: "We make", when: "Weeks two to four", text: "Ads get finished in batches, a few versions each. A person checks every one." },
  { from: 60, to: 100, name: "You run them", when: "From week three", text: "Your media team gets named files and a note on what each ad is testing. What they learn goes into next month." },
];

export function Month() {
  return (
    <ol className="tracks">
      {PARTS.map((s) => (
        <li key={s.name} style={{ "--from": s.from, "--to": s.to } as React.CSSProperties}>
          <h3>{s.name}</h3>
          <div>
            <p className="tracks-when">{s.when}</p>
            <p>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
