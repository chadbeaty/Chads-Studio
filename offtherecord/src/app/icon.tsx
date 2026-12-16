import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** The mark: a page of copy with one line redacted, and the red on-air lamp. */
export function Mark({ px }: { px: number }) {
  return (
    <div style={{ width: px, height: px, display: "flex", background: "#0f0e0c" }}>
      <svg width={px} height={px} viewBox="0 0 64 64">
        <rect width="64" height="64" fill="#0f0e0c" />
        <rect x="14" y="12" width="32" height="42" rx="1.5" fill="#efe8d8" />
        <rect x="19" y="20" width="18" height="3" fill="#17140f" opacity="0.55" />
        <rect x="19" y="28" width="22" height="6" fill="#050505" />
        <rect x="19" y="38" width="20" height="3" fill="#17140f" opacity="0.55" />
        <rect x="19" y="45" width="14" height="3" fill="#17140f" opacity="0.55" />
        <circle cx="47" cy="15" r="9" fill="#ff3a2e" opacity="0.25" />
        <circle cx="47" cy="15" r="5.5" fill="#ff3a2e" />
      </svg>
    </div>
  );
}

export default function Icon() {
  return new ImageResponse(<Mark px={512} />, size);
}
