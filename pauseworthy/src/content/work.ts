// Every ad on the site lives here. To add a real one: add an entry, set kind to "client", and give it a video.
// Nothing else needs to change. The steps are in README.md.

export const CATEGORIES = [
  "Beauty and skincare",
  "Fitness and wellness",
  "Food and beverage",
  "Home and lifestyle",
  "Technology and software",
  "Local businesses",
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Ad = {
  slug: string;
  title: string;
  category: Category;
  industry: string;
  industrySlug: string;
  format: string;
  angle: string;
  summary: string;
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
    slug: "roof-leak",
    title: "Roof repair",
    category: "Local businesses",
    industry: "Home services",
    industrySlug: "home-services",
    format: "Problem first",
    angle: "Name the thing people put off",
    summary: "Opens on the bucket everybody has had in a hallway once. The roofer doesn't show up until the second line.",
    image: "bucket",
    alt: "An orange bucket on a wood floor catching drips from a ceiling leak.",
    beats: ["The bucket is not a repair.", "And the hole is rarely right above the drip.", "Get the roof looked at."],
    kind: "concept",
  },
  {
    slug: "table-lamp",
    title: "Table lamp",
    category: "Home and lifestyle",
    industry: "Ecommerce",
    industrySlug: "ecommerce",
    format: "Mood piece",
    angle: "Say what they already say at home",
    summary: "A line people really say, over the one shot that proves it. No voiceover needed.",
    image: "lamp",
    alt: "A glowing coral mushroom-shaped lamp on a bedside table at night, next to two books and a glass of water.",
    beats: ["Turn off the big light.", "This one's for after nine.", "Plug it in. That's the setup."],
    kind: "concept",
  },
  {
    slug: "face-oil",
    title: "Face oil",
    category: "Beauty and skincare",
    industry: "Beauty and skincare",
    industrySlug: "beauty-and-skincare",
    format: "Product demonstration",
    angle: "A short ingredient list",
    summary: "Sends people to the back of the bottle they already own. The label does the selling, so there's no skin claim to defend.",
    image: "oil",
    alt: "An amber dropper bottle labelled face oil on wet white tile, in front of pink tile.",
    beats: ["Read the back of your face oil.", "Ours says six plants. That's the whole list.", "Two drops. Done."],
    kind: "concept",
  },
  {
    slug: "ac-tune-up",
    title: "AC tune-up",
    category: "Local businesses",
    industry: "Home services",
    industrySlug: "home-services",
    format: "Spokesperson",
    angle: "Help first, then the appointment",
    summary: "Made for the first hot week of the year. Gives away a tip, which is the reason to trust the phone number.",
    image: "thermo",
    alt: "A round wall thermostat reading 91 degrees inside, in late afternoon sun.",
    beats: ["It's 91. Inside.", "Check the filter before you blame the AC.", "Still hot? Book a tune-up."],
    kind: "concept",
  },
  {
    slug: "lemon-soda",
    title: "Lemon soda",
    category: "Food and beverage",
    industry: "Food and beverage",
    industrySlug: "food-and-beverage",
    format: "Product demonstration",
    angle: "Three openings, one script",
    summary: "One script shot three ways, so you can find out which first line earns the rest of the ad.",
    image: "can1",
    alt: "A lime green can of lemon soda standing in ice on a coral background.",
    beats: ["Three ingredients. Count them.", "Lemon. Cane sugar. Bubbles.", "Find it in the cold case."],
    kind: "concept",
  },
  {
    slug: "kettlebell",
    title: "Kettlebell",
    category: "Fitness and wellness",
    industry: "Fitness and wellness",
    industrySlug: "fitness-and-wellness",
    format: "Problem first",
    angle: "Beat the excuse, not the body",
    summary: "Sells the distance from the couch. Nobody gets shamed and nobody gets promised abs.",
    image: "bell",
    alt: "A coral kettlebell on a wood floor at the edge of a green rug, with a sofa behind it.",
    beats: ["The gym is 25 minutes away.", "This is next to the couch.", "Pick your weight."],
    kind: "concept",
  },
  {
    slug: "receipt-app",
    title: "Receipt app",
    category: "Technology and software",
    industry: "SaaS and technology",
    industrySlug: "saas-and-technology",
    format: "Screen and hands",
    angle: "Show the mess, then the zero",
    summary: "Paper everywhere, then a phone that says zero left. You get the product before anyone explains it.",
    image: "phone",
    alt: "A phone on a desk showing zero receipts left to sort, surrounded by paper receipts.",
    beats: ["Your glovebox is not a filing system.", "Snap it. It sorts itself.", "Start with this month."],
    kind: "concept",
  },
  {
    slug: "friday-takeout",
    title: "Neighborhood takeout",
    category: "Food and beverage",
    industry: "Restaurants and hospitality",
    industrySlug: "restaurants-and-hospitality",
    format: "Point of view",
    angle: "The exact minute they're hungry",
    summary: "Built to run Fridays from four to seven. Asks for the order directly, so the delivery apps don't get a cut.",
    image: "bag",
    alt: "A brown paper takeout bag that says hot food, on a white counter with two coffee cups and a bowl.",
    beats: ["Friday. 6:40. Nobody wants to cook.", "We do.", "Call us, not the app."],
    kind: "concept",
  },
  {
    slug: "open-house",
    title: "Open house",
    category: "Local businesses",
    industry: "Real estate",
    industrySlug: "real-estate",
    format: "Spokesperson",
    angle: "Teach one thing at the door",
    summary: "Starts at the lock, not the drone shot. The agent comes across as useful before the listing comes up.",
    image: "key",
    alt: "A brass key with a coral tag reading No. 14 hanging from the lock of a green front door.",
    beats: ["Three things to check before the kitchen.", "Water heater. Windows. Which way it faces.", "No. 14 is open Sunday."],
    kind: "concept",
  },
  {
    slug: "dental-visit",
    title: "Dental visit",
    category: "Local businesses",
    industry: "Med spas and dentists",
    industrySlug: "med-spas-and-dentists",
    format: "Spokesperson",
    angle: "Make booking the easy part",
    summary: "No smile close-ups, no before and after. Just a slot on the calendar with their name on it.",
    image: "card",
    alt: "A reception counter with a service bell and an appointment card reading Tuesday 10:40.",
    beats: ["You've been meaning to book this since spring.", "It takes two minutes.", "Tuesday at 10:40 is open."],
    kind: "concept",
  },
];

/** The two ads that make the pause sign at the top of the homepage. */
export const HERO_ADS = ["table-lamp", "roof-leak"] as const;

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
