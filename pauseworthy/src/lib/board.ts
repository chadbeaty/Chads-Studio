// A board is a list of ads and how long each one has been running. The examples on the site and the private reports
// both use it, so the counting lives here and nowhere else.
export type Runner = { brand: string; line: string; days: number; idea: string; link?: string };
export type Tally = { idea: string; ads: number; brands: number; longest: number };

/** Every idea on the board, the most widely shared first. */
export function tally(board: Runner[]): Tally[] {
  const ideas = [...new Set(board.map((r) => r.idea).filter(Boolean))];
  return ideas
    .map((idea) => {
      const mine = board.filter((r) => r.idea === idea);
      return { idea, ads: mine.length, brands: new Set(mine.map((r) => r.brand)).size, longest: Math.max(...mine.map((r) => r.days)) };
    })
    .sort((a, b) => b.brands - a.brands || b.ads - a.ads || b.longest - a.longest);
}

export const brandsOn = (board: Runner[]) => new Set(board.map((r) => r.brand)).size;
export const dayWord = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "day" : "days"}`;

/** The board boiled down: the idea most ads share, one ad from each brand using it, three at most. */
export function shortBoard(board: Runner[]) {
  const top = tally(board)[0]?.idea;
  const brands = new Set<string>();
  return board.filter((r) => r.idea === top && !brands.has(r.brand) && brands.add(r.brand)).slice(0, 3);
}
