"use client";
import { useRouter } from "next/navigation";

/** "Back" that returns where you came from (Today or Explore), or to Today when opened from a shared link. */
export function BackLink() {
  const router = useRouter();
  return (
    <button
      className="tap -ml-1 inline-flex items-center gap-1 text-lead"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push("/");
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M15 5l-7 7 7 7" />
      </svg>
      Back
    </button>
  );
}
