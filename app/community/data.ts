export const categories = [
  "Notes",
  "Study Materials",
  "Doubts",
  "Discussions",
] as const;
export type Category = (typeof categories)[number];
export type Reply = { author: string; body: string };
export type Post = {
  id: string;
  createdAt: number;
  category: Category;
  author: string;
  subject: string;
  title: string;
  body: string;
  likes: number;
  saves: number;
  comments: Reply[];
  formula?: string;
  diagram?: boolean;
  attachment?: { name: string; size: string; preview: string };
};
export type Draft = Pick<Post, "title" | "subject" | "body" | "category">;
export type Activity = { liked: boolean; saved: boolean; replies: Reply[] };
export const blank: Activity = { liked: false, saved: false, replies: [] };

// Deliberately unsorted. Anchor the sample timestamps when the demo session starts.
export function samples(now: number): Post[] {
  const ago = (minutes: number) => now - minutes * 60000;
  return [
    {
      id: "integration",
      category: "Study Materials",
      author: "Meera Shah",
      subject: "Mathematics",
      createdAt: ago(74),
      title: "Integration practice for the weekend",
      body: "I put the substitution problems first. Try spotting the inner derivative before you look at the hints.",
      attachment: {
        name: "Integration practice.pdf",
        size: "6 pages · 840 KB",
        preview:
          "1. Integrate 2x cos(x²) dx.\n2. Integrate x / (1 + x²) dx.\n\nHint: substitute u = x² in the first and u = 1 + x² in the second.",
      },
      likes: 43,
      saves: 26,
      comments: [
        {
          author: "Kabir Jain",
          body: "The second one finally made the log rule click for me.",
        },
      ],
    },
    {
      id: "motion",
      category: "Notes",
      author: "Aanya Rao",
      subject: "Physics",
      createdAt: ago(8),
      title: "Projectile motion, on one page",
      body: "My revision notes for the three formulas I keep mixing up. These assume level ground and no air resistance.",
      diagram: true,
      likes: 38,
      saves: 19,
      comments: [
        {
          author: "Neel Das",
          body: "Drawing the horizontal and vertical components separately helped me too.",
        },
        {
          author: "Meera Shah",
          body: "The equal launch and landing heights are easy to forget. Thanks!",
        },
      ],
    },
    {
      id: "revision",
      category: "Discussions",
      author: "Ishaan Sen",
      subject: "Study habits",
      createdAt: ago(144),
      title: "What sticks better than rereading?",
      body: "I’m testing active recall this week. After each chapter I close the book and write down five things I remember. How do you check what you missed?",
      likes: 17,
      saves: 5,
      comments: [
        {
          author: "Aanya Rao",
          body: "I keep a page of mistakes and revisit it two days later.",
        },
      ],
    },
    {
      id: "enzymes",
      category: "Doubts",
      author: "Rohan Mehta",
      subject: "Biology",
      createdAt: ago(32),
      title: "Why does enzyme activity level off?",
      body: "When substrate concentration increases, the graph flattens out. Would adding more enzyme change the maximum rate?",
      likes: 12,
      saves: 4,
      comments: [
        {
          author: "Anika Bose",
          body: "Yes, more enzyme provides more active sites. The original plateau comes from saturation.",
        },
      ],
    },
    {
      id: "momentum",
      formula: "p = mv",
      category: "Notes",
      author: "Zoya Khan",
      subject: "Physics",
      createdAt: ago(310),
      title: "My collision checklist",
      body: "Define the system, pick a positive direction and label each velocity with a sign. Momentum is conserved when the net external impulse is zero.",
      likes: 24,
      saves: 10,
      comments: [],
    },
    {
      id: "graphs",
      category: "Discussions",
      author: "Neel Das",
      subject: "Mathematics",
      createdAt: ago(1610),
      title: "Do you sketch before solving?",
      body: "A quick graph helped me catch two wrong signs in my calculus homework. Which functions do you sketch from memory?",
      likes: 9,
      saves: 2,
      comments: [],
    },
    {
      id: "slope",
      category: "Notes",
      author: "Anika Bose",
      subject: "Mathematics",
      createdAt: ago(1890),
      title: "A tangent from first principles",
      body: "For f(x) = x², the difference quotient simplifies to 2x + h when h ≠ 0. Only then do I take the limit as h approaches zero.",
      formula: "f′(x) = 2x",
      likes: 5,
      saves: 2,
      comments: [],
    },
    {
      id: "pressure",
      category: "Doubts",
      author: "Dev Roy",
      subject: "Physics",
      createdAt: ago(2010),
      title: "Does the shape of the container change the pressure?",
      body: "A beaker and a narrow tube are both open to air and filled to the same depth with water. Why should the pressure at the bottom match if the water weighs more in the beaker?",
      likes: 6,
      saves: 3,
      comments: [],
    },
    {
      id: "essay",
      category: "Discussions",
      author: "Tara Das",
      subject: "English",
      createdAt: ago(2600),
      title: "How do you choose evidence for an essay?",
      body: "I keep picking the longest quote in a passage. What helps you choose a shorter one that still supports your argument?",
      likes: 7,
      saves: 4,
      comments: [],
    },
    {
      id: "moles",
      category: "Notes",
      author: "Meera Shah",
      subject: "Chemistry",
      createdAt: ago(2900),
      title: "From grams to moles",
      body: "Divide the sample mass in grams by the molar mass in grams per mole. For example, 9 g of water is about 0.50 mol.",
      formula: "n = m / M",
      likes: 8,
      saves: 5,
      comments: [],
    },
    {
      id: "maps",
      category: "Study Materials",
      author: "Neel Das",
      subject: "Geography",
      createdAt: ago(3090),
      title: "Map scale warm-up",
      body: "Three quick distance conversions. I included a worked example on the first page.",
      attachment: {
        name: "Map scales.pdf",
        size: "2 pages · 212 KB",
        preview:
          "At 1:50,000 a centimetre represents 500 metres. A 6 cm route on this map covers 3 km. Try 4 cm, 7 cm and 12 cm.",
      },
      likes: 9,
      saves: 6,
      comments: [],
    },
    {
      id: "waves",
      category: "Notes",
      author: "Zoya Khan",
      subject: "Physics",
      createdAt: ago(3470),
      title: "Waves and units",
      body: "A wave with frequency 12 Hz and wavelength 0.5 m travels at 6 m/s. Multiplying cancels the cycles.",
      formula: "v = fλ",
      likes: 10,
      saves: 7,
      comments: [],
    },
    {
      id: "median",
      category: "Doubts",
      author: "Kabir Jain",
      subject: "Statistics",
      createdAt: ago(4020),
      title: "Can the mean change while the median stays put?",
      body: "I changed the highest value in a list of seven scores. The mean went up but my median stayed the same. Is that always true when only the maximum increases?",
      likes: 11,
      saves: 2,
      comments: [],
    },
    {
      id: "venn",
      category: "Notes",
      author: "Ishaan Sen",
      subject: "Mathematics",
      createdAt: ago(4520),
      title: "Counting the overlap once",
      body: "Adding the two probabilities counts their intersection twice. Subtract one copy, even when one event is a subset of the other.",
      formula: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)",
      likes: 12,
      saves: 3,
      comments: [],
    },
    {
      id: "lab",
      category: "Discussions",
      author: "Rohan Mehta",
      subject: "Biology",
      createdAt: ago(4900),
      title: "Drawing what you actually see",
      body: "I started sketching through the microscope before opening the textbook. How do you record a structure you can see but cannot identify yet?",
      likes: 13,
      saves: 4,
      comments: [],
    },
    {
      id: "elastic",
      category: "Notes",
      author: "Aanya Rao",
      subject: "Economics",
      createdAt: ago(5060),
      title: "Reading price elasticity",
      body: "I use the magnitude when classifying demand. A 2% rise in price with a 6% fall in quantity demanded gives an elasticity of −3 using those percentage changes.",
      formula: "|E| > 1 means elastic demand",
      likes: 14,
      saves: 5,
      comments: [],
    },
    {
      id: "roots",
      category: "Study Materials",
      author: "Tara Das",
      subject: "Mathematics",
      createdAt: ago(5600),
      title: "Quadratics without a calculator",
      body: "Sort these equations by the number of real roots before solving.",
      attachment: {
        name: "Root finder.pdf",
        size: "3 pages · 318 KB",
        preview:
          "Compare x² − 4 = 0, x² + 4x + 4 = 0 and x² + 1 = 0. Their discriminants are 16, 0 and −4 respectively.",
      },
      likes: 15,
      saves: 6,
      comments: [],
    },
    {
      id: "base",
      category: "Notes",
      author: "Dev Roy",
      subject: "Computer science",
      createdAt: ago(6020),
      title: "Binary place values",
      body: "Read from the right starting at 2⁰. In 10110 the set bits contribute 16, 4 and 2.",
      formula: "10110₂ = 22₁₀",
      likes: 16,
      saves: 7,
      comments: [],
    },
    {
      id: "ice",
      category: "Doubts",
      author: "Neel Das",
      subject: "Chemistry",
      createdAt: ago(6200),
      title: "Where does the energy go when ice melts?",
      body: "Our pure ice and water mixture stayed near 0 °C even as we supplied heat at atmospheric pressure. Why did the temperature only start rising once the last ice disappeared?",
      likes: 17,
      saves: 2,
      comments: [],
    },
    {
      id: "light",
      category: "Notes",
      author: "Kabir Jain",
      subject: "Physics",
      createdAt: ago(6890),
      title: "Thin lenses and optical power",
      body: "Use the focal length in metres. A converging lens with a focal length of +0.25 m has a power of +4 dioptres.",
      formula: "P = 1 / f",
      likes: 5,
      saves: 3,
      comments: [],
    },
    {
      id: "poem",
      category: "Discussions",
      author: "Meera Shah",
      subject: "English",
      createdAt: ago(7320),
      title: "Reading a poem aloud",
      body: "I noticed a shift in rhythm halfway through the last stanza. Do you mark pauses on the page or listen to a recording first?",
      likes: 6,
      saves: 4,
      comments: [],
    },
    {
      id: "circle",
      category: "Notes",
      author: "Aanya Rao",
      subject: "Mathematics",
      createdAt: ago(7800),
      title: "Radians make arc length simple",
      body: "For a quarter turn the central angle is π/2 radians. On a circle of radius 6 cm the corresponding arc measures 3π cm.",
      formula: "s = rθ",
      likes: 7,
      saves: 5,
      comments: [],
    },
    {
      id: "cells",
      category: "Study Materials",
      author: "Anika Bose",
      subject: "Biology",
      createdAt: ago(8340),
      title: "Cell structure recall cards",
      body: "Cover the answers and identify each organelle from its function.",
      attachment: {
        name: "Cell cards.pdf",
        size: "4 pages · 526 KB",
        preview:
          "Which organelle modifies and sorts proteins for export? The Golgi apparatus. Where are polypeptides assembled? On ribosomes.",
      },
      likes: 8,
      saves: 6,
      comments: [],
    },
    {
      id: "density",
      category: "Notes",
      author: "Zoya Khan",
      subject: "Physics",
      createdAt: ago(9100),
      title: "Density from a displacement reading",
      body: "A fully submerged solid raises the reading from 35 mL to 47 mL. Its volume is 12 cm³. With a mass of 30 g its density is 2.5 g/cm³.",
      formula: "ρ = m / V",
      likes: 9,
      saves: 7,
      comments: [],
    },
  ];
}
export function relative(time: number, now: number) {
  const mins = Math.floor((now - time) / 60000);
  return mins < 1
    ? "Just now"
    : mins < 60
      ? mins + "m ago"
      : mins < 1440
        ? Math.floor(mins / 60) + "h ago"
        : Math.floor(mins / 1440) + "d ago";
}
