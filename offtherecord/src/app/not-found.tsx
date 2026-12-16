import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <Shell>
      <div className="py-20 text-center">
        <div className="kicker">NO COMMENT</div>
        <h1 className="display mt-2 text-[2.6rem] leading-none font-extrabold italic">This page was never here.</h1>
        <p className="mt-3 text-paper-2">If anyone asks, you didn&apos;t see anything.</p>
        <Button href="/" className="mt-8">
          Back to the front page
        </Button>
      </div>
    </Shell>
  );
}
