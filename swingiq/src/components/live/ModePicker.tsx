"use client";
import { Segmented } from "@/components/ui";
import type { SwingMode } from "@/engine/types";

/** Pitched ball or tee. Off a tee, Gapper knows where the ball is before the swing, so contact is easier to pin down. */
export function ModePicker({ value, onChange }: { value: SwingMode; onChange: (m: SwingMode) => void }) {
  return (
    <div>
      <span className="mb-2 block text-sm text-chalk-2">What are you hitting?</span>
      <Segmented
        label="Pitch or tee"
        value={value}
        onChange={onChange}
        options={[
          { value: "pitch", label: "Live pitching" },
          { value: "tee", label: "Off a tee" },
        ]}
      />
      <p className="mt-2 text-[13px] text-chalk-3">{modeNote(value)}</p>
    </div>
  );
}

export function modeNote(m: SwingMode): string {
  return m === "tee"
    ? "Keep the tee in the picture. Gapper watches the ball leave the tee to time contact, no mic needed. Pitch speed and timing to the pitch don't apply."
    : "Front toss, a pitcher or a machine. Contact comes from the mic or your hand speed.";
}
