import { consistency, type Target } from "./analytics";
export type Achievement = {
  name: string;
  goal: number;
  value: number;
  criteria: string;
  earned: boolean;
};
export function achievements(all: Target[], today: string): Achievement[] {
  const count = all.filter((t) => t.done).length;
  const best = consistency(all, today).best;
  return [1, 5, 10, 25, 3].map((goal, i) => {
    const value = i === 4 ? best : count;
    return {
      name: [
        "First light",
        "Finding rhythm",
        "Double digits",
        "Quarter century",
        "Three in a row",
      ][i],
      value,
      goal,
      earned: value >= goal,
      criteria:
        i === 4
          ? "Finish targets on 3 consecutive days"
          : "Complete " + goal + (goal === 1 ? " target" : " targets"),
    };
  });
}
