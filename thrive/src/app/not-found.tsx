import Link from "next/link";
import { Shell } from "@/components/Shell";

export default function NotFound() {
  return (
    <Shell>
      <h1 className="t-display pt-10">Nothing on this page</h1>
      <p className="mt-3 text-lead">The link may be old. Today&apos;s plan is right where you left it.</p>
      <Link href="/" className="btn btn-trim mt-5">
        Back to Today
      </Link>
    </Shell>
  );
}
