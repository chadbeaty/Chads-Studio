import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** The mark: a strip of painted doorframe with three pencil height marks climbing it. */
export function Mark({ px }: { px: number }) {
  return (
    <div style={{ width: px, height: px, display: "flex", background: "#f2efe8" }}>
      <svg width={px} height={px} viewBox="0 0 64 64">
        <rect width="64" height="64" fill="#f2efe8" />
        <rect x="14" y="0" width="13" height="64" fill="#4d5532" />
        <rect x="14" y="0" width="1.6" height="64" fill="#3b4226" />
        <path d="M27 46h17" stroke="#c4553e" strokeWidth="3" strokeLinecap="round" />
        <path d="M27 34h22" stroke="#2a7774" strokeWidth="3" strokeLinecap="round" />
        <path d="M27 21h14" stroke="#23252a" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function Icon() {
  return new ImageResponse(<Mark px={512} />, size);
}
