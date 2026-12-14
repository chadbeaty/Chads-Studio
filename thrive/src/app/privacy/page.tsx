import { Shell } from "@/components/Shell";

export const metadata = { title: "Privacy" };

const ITEMS: [string, string][] = [
  ["What we keep", "Your child's first name or a nickname, their birthday (to work out their age and stage), interests you pick, the activities you mark done or swap, and your minutes and materials settings. That's it."],
  ["What we never ask for", "No photos, videos, voice, location, school, health records, last names or contact details for your child. No questionnaires about your child's abilities."],
  ["Where it lives", "On this phone, in the app's own storage. If you create a family account, a copy is kept in our database so a second parent can see the same plan. Each family's data is walled off from every other family by database rules."],
  ["Who sees it", "You and any parent you invite. No public profiles, no social features, no sharing with other families."],
  ["Ads and tracking", "None. No advertising, no ad trackers, no selling or renting data. We count a few in-app events (like 'opened the app' or 'finished an activity') on your device to understand whether Thrive is useful during the beta."],
  ["Your controls", "Download a copy or erase everything from the Family page at any time. Deleting your account removes your family's cloud copy if you're the last parent in it."],
  ["Not a medical tool", "Thrive is a parenting guide. It doesn't screen, diagnose or evaluate children. For any concern about development, talk with your pediatrician."],
];

export default function Privacy() {
  return (
    <Shell>
      <p className="t-meta pt-4">Privacy</p>
      <h1 className="t-display mt-1">Your child&apos;s information stays yours</h1>
      <dl className="mt-6 divide-y divide-rule border-y border-rule">
        {ITEMS.map(([t, d]) => (
          <div key={t} className="py-4">
            <dt className="font-serif text-[1.1rem] font-semibold">{t}</dt>
            <dd className="mt-1 text-[0.97rem]">{d}</dd>
          </div>
        ))}
      </dl>
      <p className="t-meta mt-6">
        Beta notice: this summary describes how the app is built. A full privacy policy, reviewed by a lawyer for children&apos;s privacy law (COPPA and state laws), comes before public launch.
      </p>
    </Shell>
  );
}
