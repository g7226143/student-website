import { samples, type Post } from "../community/data";

export const year = "2026–27";
const sequences = {
  board: "CBSE",
  year,
  level: "Class 9",
  subject: "Mathematics",
  chapter: "Sequences & Progressions",
  syllabus:
    "https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Maths_SecP1IX_2026-27.pdf",
  topics: [
    {
      title: "Arithmetic progression",
      formula: "a + (n − 1)d",
      note: "In an AP, the difference d between consecutive terms stays constant. Subtract an earlier term from the next one. Starting at a, reaching position n takes n − 1 jumps.",
      example:
        "For 18, 15, 12, … the difference is −3. The sixth term is 18 + 5 × (−3) = 3. Check by continuing the list through 9, 6, 3.",
    },
    {
      title: "Geometric progression",
      formula: "a × rⁿ⁻¹",
      note: "In a GP, each term is the previous term multiplied by a fixed ratio r. Divide a term by its nonzero predecessor to find r. The exponent counts the multiplications since the first term.",
      example:
        "A sheet is folded in half repeatedly. With 2 layers after fold one, the pattern is 2, 4, 8, … . After fold five there are 2 × 2⁴ = 32 layers.",
    },
    {
      title: "Sum of natural numbers",
      formula: "1 + 2 + … + n = n(n + 1) / 2",
      note: "Write the sum again in reverse order and add vertically. Every pair gives n + 1. There are n pairs and you counted the sum twice, so divide by two.",
      example:
        "For 1 through 8, pair 1 with 8, 2 with 7, 3 with 6 and 4 with 5. Four pairs give 4 × 9 = 36, the same as 8 × 9 / 2.",
    },
  ],
  questions: [
    [
      "Start with 7 problems and add 4 per session. How many in session 12?",
      "This is an AP with first term 7 and difference 4.",
      "There are 12 − 1 = 11 increases.",
      "7 + 11 × 4 = 51 problems.",
    ],
    [
      "A grid starts with 3 lines and doubles each stage. How many at stage 7?",
      "Doubling gives a GP with ratio 2.",
      "Stage 7 is six doublings after stage 1.",
      "3 × 2⁶ = 3 × 64 = 192 lines.",
    ],
    [
      "A staircase has 1 tile in row 1, 2 in row 2, and so on. How many tiles in 15 rows?",
      "Count all the rows by adding 1 through 15.",
      "Pairing with the reverse sum gives 15 × 16 = 240.",
      "Divide by two to get 120 tiles.",
    ],
  ],
  summary:
    "Compare adjacent terms. A fixed difference signals an AP and a fixed multiplier signals a GP. For a single term, count the jumps from position one. For a total, include every row.",
};
type Tags = Pick<
  typeof sequences,
  "board" | "year" | "level" | "subject" | "chapter"
>;
export type Resource = Tags & {
  id: string;
  title: string;
  description: string;
  kind: string;
  preview: string;
  post?: Post;
  lesson?: typeof sequences;
};
const editions = [
  [
    "notes",
    "Study notes",
    "Sequences & Progressions",
    "Recognise AP and GP patterns and work through three examples.",
    "3, 6, 9, 12, …",
  ],
  [
    "formulas",
    "Formula sheet",
    "The nth term",
    "Compare the two term rules and recap the sum of the first n natural numbers.",
    "a + (n − 1)d",
  ],
  [
    "summary",
    "Chapter summary",
    "Difference or ratio?",
    "A quick guide to choosing a rule and avoiding off-by-one errors.",
    "3, 6, 12, 24, …",
  ],
  [
    "practice",
    "Practice",
    "Three pattern problems",
    "Try a session plan, a growing grid and a tiled staircase before checking your reasoning.",
    "1 + 2 + … + n",
  ],
];
export const library: Resource[] = editions.map(
  ([id, kind, title, description, preview]) => ({
    ...sequences,
    id,
    kind,
    title,
    description,
    preview,
    lesson: sequences,
  }),
);

// Additional academic tags apply only to these fictional Community examples.
const tags: Record<string, [number, string]> = {
  integration: [12, "Integrals"],
  motion: [11, "Motion in a Plane"],
  momentum: [11, "Laws of Motion"],
  slope: [11, "Limits and Derivatives"],
  moles: [11, "Mole Concept"],
  maps: [11, "Map Scales"],
  waves: [11, "Waves"],
  venn: [11, "Probability"],
  elastic: [11, "Demand"],
  roots: [10, "Quadratic Equations"],
  base: [11, "Number Systems"],
  light: [10, "Light"],
  circle: [11, "Trigonometric Functions"],
  cells: [9, "Cell Structure"],
  density: [9, "Density"],
};
export function contributions(start: number): Resource[] {
  return samples(start)
    .filter((post) => tags[post.id])
    .map((post) => {
      const [grade, chapter] = tags[post.id];
      return {
        id: post.id,
        post,
        board: "CBSE",
        level: "Class " + grade,
        year,
        subject: post.subject,
        chapter,
        title: post.title,
        description: post.body,
        kind: post.attachment ? "PDF" : "Notes",
        preview:
          post.attachment?.preview ?? post.formula ?? "Range = u² sin(2θ) / g",
      };
    });
}
export const labels = {
  board: "Board",
  year: "Academic year",
  level: "Class",
  subject: "Subject",
  chapter: "Chapter",
  kind: "Resource type",
};
export type Field = keyof typeof labels;
export const options = {
  board: ["CBSE", "ICSE", "State board", "JEE"],
  year: [year, "2025–26"],
  level: ["Class 9", "Class 10", "Class 11", "Class 12", "Competitive prep"],
  subject: [] as string[],
  chapter: [] as string[],
  kind: [] as string[],
};
