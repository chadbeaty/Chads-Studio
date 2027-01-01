// Six worked examples, one per category we want to be known for. Each follows the same path as a real job: the client,
// what the competition keeps running, the gap, our idea, the ad.
// EVERY BRAND, AD AND NUMBER HERE IS MADE UP, and every page that shows one says so. Competitors are letters on purpose,
// so nobody mistakes them for a real company. If you ever publish a real one, put it in a new file with its sources.
import type { Runner } from "@/lib/board";

export type Study = {
  /** Same as the ad's slug in work.ts. */
  slug: string;
  category: string;
  client: string;
  product: string;
  /** One line each, for the side-by-side on the home and work pages. */
  they: string;
  us: string;
  board: Runner[];
  seen: string[];
  gap: string;
  idea: string;
  why: string;
  /** Other first lines for the same ad. */
  openings: [string, string, string];
};

const ad = (brand: string, days: number, idea: string, line: string): Runner => ({ brand: `Brand ${brand}`, days, idea, line });

export const STUDIES: Study[] = [
  {
    slug: "face-oil",
    category: "Skincare and beauty",
    client: "A skincare brand with one hero product, sold online.",
    product: "A face oil with six ingredients.",
    they: "Show a face getting better.",
    us: "Show the back of the bottle.",
    board: [
      ad("A", 231, "Before and after", "Day 1 to day 28"),
      ad("B", 204, "Before and after", "My skin before I knew about this"),
      ad("C", 187, "White coat", "A dermatologist reacts"),
      ad("A", 142, "Before and after", "Watch it fade"),
      ad("D", 118, "Morning routine", "My whole morning, five steps"),
      ad("E", 96, "Before and after", "Four weeks, no filter"),
      ad("C", 61, "First-order offer", "20% off your first bottle"),
      ad("D", 44, "Morning routine", "Get ready with me"),
    ],
    seen: [
      "Three of the five brands lead with a face, before and after. Those are also most of the longest runs.",
      "Every one of those asks you to believe a result you can't check.",
      "Nobody shows the label for longer than a second.",
    ],
    gap: "They're all asking people to trust a face. Nobody's asking them to read a label.",
    idea: "Send people to the bottle they already own. Ours has six ingredients. Theirs has a paragraph.",
    why: "It's something you can check in your own bathroom, so it earns trust in one line. There's no skin claim to defend, and it works with the sound off.",
    openings: ["Read the back of your face oil.", "Six plants. Name them.", "Your face oil has a back side. Turn it over."],
  },
  {
    slug: "daily-vitamins",
    category: "Health and wellness",
    client: "A vitamin subscription, two years in, growing on paid social.",
    product: "A month of vitamins, already sorted by day.",
    they: "Explain what's in the pill.",
    us: "Show the day you forgot it.",
    board: [
      ad("A", 263, "Founder to camera", "Why I started this company"),
      ad("B", 221, "What's inside", "What's really in your multivitamin"),
      ad("A", 176, "Take the quiz", "Find your formula in two minutes"),
      ad("C", 158, "What's inside", "I read 40 labels so you don't have to"),
      ad("D", 133, "Founder to camera", "I couldn't find a clean one"),
      ad("E", 97, "What's inside", "Clean. Tested. Third party."),
      ad("B", 72, "Unboxing", "Here's month one"),
      ad("C", 51, "What's inside", "Scientists made this"),
    ],
    seen: [
      "Three of five brands run on ingredients. Two more have a founder talking about ingredients.",
      "The longest run is a person telling a story, not a product shot.",
      "Nobody mentions the part where people stop taking them.",
    ],
    gap: "Everyone's selling a better pill. The real problem is Wednesday's, still sitting in the box on Friday.",
    idea: "Open on a weekly pill box with one day still full. Everybody knows that box.",
    why: "People see themselves in one second. It sells the habit, so there's no health claim to clear with legal.",
    openings: ["It's Friday. Wednesday's is still in there.", "You didn't quit. You forgot.", "Four days out of seven. Be honest."],
  },
  {
    slug: "lemon-soda",
    category: "Food and beverage",
    client: "A soda brand in regional grocery, starting to sell online.",
    product: "A lemon soda with three ingredients.",
    they: "Pick a fight with regular soda.",
    us: "Count to three.",
    board: [
      ad("A", 247, "The swap", "I gave up regular soda for this"),
      ad("B", 209, "Taste test", "We asked 20 strangers"),
      ad("C", 171, "The swap", "Swap your 3 pm soda"),
      ad("A", 139, "The swap", "My kids can't tell"),
      ad("D", 120, "Taste test", "Blindfold on"),
      ad("E", 88, "Summer mood", "Pool day, but in a can"),
      ad("B", 63, "The swap", "Drink this, not that"),
      ad("C", 41, "Bundle offer", "Build your own case"),
    ],
    seen: [
      "Three of five brands sell the swap: give up the old soda, drink this one.",
      "Taste tests are the only other idea that more than one brand keeps on.",
      "Most of them need 15 seconds of talking before you see the can.",
    ],
    gap: "Half the category is arguing with regular soda. Nobody just holds up the can and says what's in it.",
    idea: "Three ingredients, counted out loud, with the can in frame from the first second.",
    why: "It's short enough to check and it puts the package up front, so people can find it on a shelf. One script also gives us twelve versions to test.",
    openings: ["Three ingredients. Count them.", "It's basically a lemon with a tab.", "It's 3 pm. Not coffee. Not again."],
  },
  {
    slug: "kettlebell",
    category: "Fitness",
    client: "A home equipment brand, funded, spending across Meta and TikTok.",
    product: "An adjustable kettlebell.",
    they: "Sell the body you'll have in 90 days.",
    us: "Sell tonight.",
    board: [
      ad("A", 238, "Transformation", "90 days, one bell"),
      ad("B", 216, "Trainer demo", "Five moves, one trainer"),
      ad("C", 181, "Transformation", "Twelve weeks later"),
      ad("D", 149, "Trainer demo", "Try this 10-minute circuit"),
      ad("A", 126, "Transformation", "What eight weeks looks like"),
      ad("E", 92, "Trainer demo", "Your coach is in the app"),
      ad("B", 57, "Transformation", "Day 1. Day 60."),
      ad("D", 33, "Free shipping", "Ships free this week"),
    ],
    seen: [
      "Two ideas cover almost everything: a body changing, or a trainer showing moves.",
      "Both of them talk to people who already work out.",
      "Nobody deals with the excuse, which is what the person on the couch is using right now.",
    ],
    gap: "Everybody's selling day 90. Nobody's selling 8:40 on a Tuesday night.",
    idea: "Put the kettlebell next to the couch and say how far away the gym is.",
    why: "It answers the excuse before they make it. No promised results, which ad platforms are strict about, and nobody gets shamed.",
    openings: ["The gym is 25 minutes away.", "You have twelve minutes.", "Leave it where you'll trip over it."],
  },
  {
    slug: "table-lamp",
    category: "Home and lifestyle",
    client: "An online lighting brand with a handful of strong sellers.",
    product: "A small lamp for the bedroom or the couch.",
    they: "Make over the whole room.",
    us: "Turn one light off.",
    board: [
      ad("A", 225, "Room makeover", "This room took one weekend"),
      ad("B", 193, "Room makeover", "Restyle this corner with me"),
      ad("C", 168, "Designer tips", "A designer's three rules"),
      ad("A", 141, "Room makeover", "Watch this room change"),
      ad("D", 104, "Unboxing", "Unbox it with me"),
      ad("E", 83, "Room makeover", "One corner, three ways"),
      ad("C", 58, "Sale", "15% off all lighting"),
      ad("B", 29, "Designer tips", "Tip of the week"),
    ],
    seen: [
      "Three of five brands run makeovers, and those last the longest.",
      "They all need a full room, a crew and a good-looking apartment.",
      "You have to picture redoing your whole place before you want the lamp.",
    ],
    gap: "Every ad is a renovation. Nobody's selling the minute you turn off the bright one.",
    idea: "One line people already say at home, over the one shot that proves it.",
    why: "It sells a feeling they can have tonight, not a project. It's one shot, so new versions are quick to make.",
    openings: ["Turn off the big light.", "Your ceiling light is doing too much.", "This one's for after nine."],
  },
  {
    slug: "key-finder",
    category: "Consumer technology",
    client: "A hardware startup, Series A, one product in market.",
    product: "A tracking tag for keys and bags.",
    they: "Show the map in the app.",
    us: "Show the couch.",
    board: [
      ad("A", 252, "App demo", "See it on the map"),
      ad("B", 218, "App demo", "How it works in 15 seconds"),
      ad("C", 174, "Lost luggage", "My bag went to Denver"),
      ad("A", 151, "App demo", "How far does it reach?"),
      ad("D", 117, "App demo", "Two years on one battery"),
      ad("C", 86, "Lost luggage", "Never check a bag without it"),
      ad("E", 49, "Gift", "The gift they'll use"),
      ad("D", 25, "App demo", "Works with your phone"),
    ],
    seen: [
      "Three of five brands lead with the app. That's most of the longest runs too.",
      "The only story anyone tells is lost luggage, which happens twice a year.",
      "Nobody shows the thing that happens every morning.",
    ],
    gap: "They're all showing a map. Your keys aren't on a map. They're in the couch.",
    idea: "Start in the cushions. The tag lights up. That's the demo.",
    why: "It's the version of the problem everybody has had this week, and the product explains itself in one shot.",
    openings: ["It's in the couch. It's always the couch.", "You've checked that coat twice.", "You're already late. They're in the couch."],
  },
];

export const studyBySlug = (slug: string) => STUDIES.find((s) => s.slug === slug);
/** The label every made-up example carries. */
export const MADE_UP = "Made-up market. Every brand, ad and number here is invented to show the format.";
