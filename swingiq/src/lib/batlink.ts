/**
 * Links that carry a bat from the public bat pages into the app: "Add" on /slowpitch-bats opens the form on /bats with
 * that bat picked, by way of /start for someone who hasn't set up a hitter. Only the names travel; /bats looks them up
 * in the catalog and ignores anything that isn't in it.
 */
export type BatNames = { brand: string; model: string };

const query = (b: BatNames) => new URLSearchParams({ brand: b.brand, model: b.model }).toString();

export const addBatHref = (b: BatNames) => `/bats?${query(b)}`;
export const setupForBatHref = (b: BatNames) => `/start?${query(b)}`;

export function batFromSearch(search: string): BatNames | null {
  const p = new URLSearchParams(search);
  const brand = p.get("brand")?.slice(0, 60);
  const model = p.get("model")?.slice(0, 80);
  return brand && model ? { brand, model } : null;
}
