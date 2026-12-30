export type Score = {
  displayName: string;
  completed: number;
  planned: number;
  activeDays: number;
};
export type BoardPeriod = "Weekly" | "Monthly";
export const samples: Record<BoardPeriod, Score[]> = {
  Weekly: [
    { displayName: "Mint Finch", completed: 11, planned: 13, activeDays: 4 },
    { displayName: "Luna Pine", completed: 16, planned: 18, activeDays: 6 },
    { displayName: "Echo Moss", completed: 14, planned: 16, activeDays: 5 },
    { displayName: "Nova Reed", completed: 14, planned: 15, activeDays: 6 },
    { displayName: "Fern Fox", completed: 11, planned: 13, activeDays: 5 },
    { displayName: "Blue Jay", completed: 9, planned: 10, activeDays: 4 },
  ],
  Monthly: [
    { displayName: "Echo Moss", completed: 49, planned: 52, activeDays: 18 },
    { displayName: "Nova Reed", completed: 46, planned: 50, activeDays: 17 },
    { displayName: "Fern Fox", completed: 44, planned: 48, activeDays: 19 },
    { displayName: "Blue Jay", completed: 40, planned: 48, activeDays: 18 },
    { displayName: "Mint Finch", completed: 52, planned: 60, activeDays: 21 },
    { displayName: "Luna Pine", completed: 49, planned: 56, activeDays: 22 },
  ],
};
// Compare exact fractions, not rounded display percentages. Equal scores
// share competition rank (1, 2, 2, 4). Active days never affect position.
export function rank(entries: Score[]) {
  function compare(a: Score, b: Score) {
    return (
      b.completed - a.completed ||
      b.completed * a.planned - a.completed * b.planned
    );
  }
  let position = 0;
  return [...entries].sort(compare).map((row, i, ordered) => {
    if (!i || compare(ordered[i - 1], row) !== 0) position = i + 1;
    return { ...row, rank: position };
  });
}
