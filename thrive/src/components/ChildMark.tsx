import type { Child } from "@/lib/model";
import { ageOn, formatAge, localToday } from "@/lib/age";

/** A child's name written in their pencil colour, underlined like a height mark on the doorframe, with their age. */
export function ChildMark({ child, today = localToday(), size = "md" }: { child: Child; today?: string; size?: "md" | "lg" }) {
  return (
    <div className={`pencil-${child.pencil}`}>
      <div className="flex items-baseline gap-3">
        <span className={`t-hand text-pencil ${size === "lg" ? "text-[2rem]" : "text-[1.55rem]"} leading-none`}>{child.name}</span>
        <span className="t-meta">{formatAge(ageOn(child.dob, today))}</span>
      </div>
      <div className="pencil-line mt-1.5 w-24" />
    </div>
  );
}

/** Small switcher between children on Roadmap and Progress. */
export function ChildSwitch({ kids, value, onChange }: { kids: Child[]; value: string; onChange: (id: string) => void }) {
  if (kids.length < 2) return null;
  return (
    <div role="tablist" aria-label="Choose a child" className="no-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5">
      {kids.map((k) => (
        <button
          key={k.id}
          role="tab"
          aria-selected={k.id === value}
          onClick={() => onChange(k.id)}
          className={`pencil-${k.pencil} chip shrink-0 gap-2 ${k.id === value ? "border-graphite bg-graphite text-paper" : ""}`}
        >
          <span aria-hidden className="bg-pencil inline-block h-2.5 w-2.5 rounded-full" />
          {k.name}
        </button>
      ))}
    </div>
  );
}
