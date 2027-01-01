// Every ad on the site lives here. To add a real one: add an entry, set kind to "client", and give it a video.
// The research behind each one is in studies.ts. The steps are in README.md.

export type Ad = {
  slug: string;
  title: string;
  industrySlug: string;
  /** Still image in /public/work, without size or extension. */
  image: string;
  alt: string;
  /** What's on screen: the opening, the middle and the ask. */
  beats: [string, string, string];
  kind: "concept" | "client";
  /** True when a person on screen was made with AI. The player then says so, always. */
  aiActor?: boolean;
  /** Files in /public/work. Once set, the player plays this instead of stepping through the still. */
  video?: { src: string; captions?: string };
};

export const ADS: Ad[] = [
  {
    slug: "face-oil",
    title: "Face oil",
    industrySlug: "skincare-and-beauty",
    image: "oil",
    alt: "An amber dropper bottle labelled face oil on wet white tile, in front of pink tile.",
    beats: ["Read the back of your face oil.", "Ours says six plants. That's the whole list.", "Two drops. Done."],
    kind: "concept",
  },
  {
    slug: "daily-vitamins",
    title: "Daily vitamins",
    industrySlug: "health-and-wellness",
    image: "pills",
    alt: "A coral weekly pill box on a counter. Every day is open and empty except Wednesday and Saturday, which still have vitamins in them.",
    beats: ["It's Friday. Wednesday's is still in there.", "We sort the week. You open today.", "Start with one week."],
    kind: "concept",
  },
  {
    slug: "lemon-soda",
    title: "Lemon soda",
    industrySlug: "food-and-beverage",
    image: "can1",
    alt: "A lime green can of lemon soda standing in ice on a coral background.",
    beats: ["Three ingredients. Count them.", "Lemon. Cane sugar. Bubbles.", "Get a case sent home."],
    kind: "concept",
  },
  {
    slug: "kettlebell",
    title: "Kettlebell",
    industrySlug: "fitness",
    image: "bell",
    alt: "A coral kettlebell on a wood floor at the edge of a green rug, with a sofa behind it.",
    beats: ["The gym is 25 minutes away.", "This is next to the couch.", "Pick your weight."],
    kind: "concept",
  },
  {
    slug: "table-lamp",
    title: "Table lamp",
    industrySlug: "home-and-lifestyle",
    image: "lamp",
    alt: "A glowing coral mushroom-shaped lamp on a bedside table at night, next to two books and a glass of water.",
    beats: ["Turn off the big light.", "This one's for after nine.", "Plug it in. That's the setup."],
    kind: "concept",
  },
  {
    slug: "key-finder",
    title: "Key finder",
    industrySlug: "consumer-technology",
    image: "couch",
    alt: "A set of keys with a round coral tracking tag, lit up, caught between two green couch cushions.",
    beats: ["It's in the couch. It's always the couch.", "Tap your phone. It chirps.", "Put one on your keys."],
    kind: "concept",
  },
  {
    slug: "receipt-app",
    title: "Receipt app",
    industrySlug: "saas",
    image: "phone",
    alt: "A phone on a desk showing zero receipts left to sort, surrounded by paper receipts.",
    beats: ["Your glovebox is not a filing system.", "Snap it. It sorts itself.", "Start with this month."],
    kind: "concept",
  },
];

/** "Same ad, different opening": pick one of each and it plays. */
export const MIX = {
  openings: [
    { label: "The list", line: "Three ingredients. Count them.", image: "can1" },
    { label: "The joke", line: "It's basically a lemon with a tab.", image: "can2" },
    { label: "The moment", line: "It's 3 pm. Not coffee. Not again.", image: "can3" },
  ],
  middles: [
    { label: "What's in it", line: "Lemon. Cane sugar. Bubbles.", image: "can2" },
    { label: "How it tastes", line: "Tart first. Sweet second.", image: "can1" },
  ],
  closes: [
    { label: "Go find it", line: "Find it in the cold case.", image: "can3" },
    { label: "Go order it", line: "Get a case sent home.", image: "can1" },
  ],
} as const;

export const adBySlug = (slug: string) => ADS.find((a) => a.slug === slug);
