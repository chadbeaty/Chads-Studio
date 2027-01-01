// One page per industry. Each has to say something only true of that industry, or it shouldn't exist.
// `look` is what we'd go looking for first. It is never written as something we've found, because we haven't looked yet.

export type Industry = {
  slug: string;
  name: string;
  /** Used in "openings we'd try for …". */
  noun: string;
  hook: string;
  metaTitle: string;
  metaDescription: string;
  headline: string;
  intro: string;
  hard: { title: string; text: string };
  look: string[];
  ideas: { opening: string; format: string; why: string }[];
  careful: string;
  /** Slugs from work.ts. */
  ads: string[];
  related: string[];
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "skincare-and-beauty",
    name: "Skincare and beauty",
    noun: "skincare and beauty brands",
    hook: "Read the back of your face oil.",
    metaTitle: "Ad creative for skincare and beauty brands",
    metaDescription: "Competitor ad research and original video ads for skincare and beauty brands. See what your market keeps running, then run something else.",
    headline: "Everyone in your category has a dropper bottle.",
    intro: "And a hand touching a cheek. We look at what your competitors keep paying to run, then find you something to say that isn't that.",
    hard: {
      title: "The best line is usually the one you can't say.",
      text: "Once an ad says it treats, heals or cures something, you've got a different kind of problem. So we sell what you can show. How it feels. How much you use. What's in it and what isn't.",
    },
    look: ["How many brands lean on before-and-afters, and for how long", "Who's on camera: a customer, a founder or a white coat", "Which claims show up, and how carefully they're worded"],
    ideas: [
      { opening: "This is how much you need.", format: "Texture close-up", why: "Shows the product working without a single claim." },
      { opening: "Your whole routine could be two things.", format: "Spokesperson", why: "Simple sells to people with a full bathroom shelf." },
      { opening: "The shelf test. Yours against what's already there.", format: "Side by side", why: "They picture their own shelf, and what they'd throw out." },
    ],
    careful: "We never have an AI actor pretend to be a customer with results. If someone says it worked for them, that's a real person, with permission, and a result that's typical.",
    ads: ["face-oil"],
    related: ["health-and-wellness", "home-and-lifestyle"],
  },
  {
    slug: "health-and-wellness",
    name: "Health and wellness",
    noun: "health and wellness brands",
    hook: "It's Friday. Wednesday's is still in there.",
    metaTitle: "Ad creative for health and wellness brands",
    metaDescription: "Competitor ad research and original video ads for supplement, sleep and wellness brands, with scripts your legal team can sign off on.",
    headline: "Sell the habit, not the miracle.",
    intro: "Your category is full of founders, scientists and big promises. We find out which of those your competitors keep running, and where there's room to just sound like a person.",
    hard: {
      title: "Legal reads every word. So do we.",
      text: "Supplement and wellness ads get turned down, by platforms and by your own lawyers. We write scripts that sell the routine, the taste, the packaging and the moment. Then there's a lot less to take out.",
    },
    look: ["How many competitors lead with a founder", "Where the quiz comes in, and what it promises", "Which ads never make a health claim at all"],
    ideas: [
      { opening: "You didn't quit. You forgot.", format: "Problem first", why: "Takes the blame off them, which is why they keep watching." },
      { opening: "This lives next to the coffee now.", format: "Day in the life", why: "Ties the product to something they already do every morning." },
      { opening: "What it tastes like. Honestly.", format: "First taste", why: "Answers the question most people are too polite to ask." },
    ],
    careful: "Health claims need real evidence behind them, so send it with the brief. No invented patients, no fake doctors, and nothing that says it treats a condition unless you're cleared to say it.",
    ads: ["daily-vitamins"],
    related: ["fitness", "food-and-beverage"],
  },
  {
    slug: "food-and-beverage",
    name: "Food and beverage",
    noun: "food and beverage brands",
    hook: "Three ingredients. Count them.",
    metaTitle: "Ad creative for food and beverage brands",
    metaDescription: "Competitor ad research and original video ads for packaged food and drink brands, built for online orders and for the store shelf.",
    headline: "You've got one second to make them thirsty.",
    intro: "After that you can tell them what's in it. We study what the brands around you keep on air, and how long it takes them to show the package.",
    hard: {
      title: "People buy it in a store you don't own.",
      text: "A food ad has two jobs. Make them want it, then make sure they can spot it on a shelf. So the package shows up early, the right way around, and big enough to remember.",
    },
    look: ["How many seconds before you see the product", "Taste, health or price: which one they lead with", "Who's sending people to a store and who's selling direct"],
    ideas: [
      { opening: "What I'd put this on.", format: "Recipe in one shot", why: "One idea they can use tonight beats a list of five." },
      { opening: "Third shelf. Green can.", format: "Store finder", why: "Made for the week you land in a new chain." },
      { opening: "My kid thinks this is the bad one.", format: "Spokesperson", why: "Every parent knows that trade, and it says the taste is good." },
    ],
    careful: "We only say what's on your label. Words like healthy and natural come with rules, so we leave them out unless you've cleared them.",
    ads: ["lemon-soda"],
    related: ["health-and-wellness", "home-and-lifestyle"],
  },
  {
    slug: "fitness",
    name: "Fitness",
    noun: "fitness brands",
    hook: "The gym is 25 minutes away.",
    metaTitle: "Ad creative for fitness brands",
    metaDescription: "Competitor ad research and original video ads for fitness equipment, apps and apparel. Honest angles, with no promised transformations.",
    headline: "The excuse is the competition.",
    intro: "Too far, too long, too crowded, too late to start. We see which of those your competitors already go after, and take the one they missed.",
    hard: {
      title: "Most fitness ads talk to people who already work out.",
      text: "It feels safe, because that's who's in the comments. But the bigger group is on the couch, half interested. They need an ad about tonight, not about day 90.",
    },
    look: ["How much of the category is bodies changing", "Whether anyone talks to beginners", "App, gear or plan: what they say you're buying"],
    ideas: [
      { opening: "You have twelve minutes.", format: "Timer on screen", why: "The clock keeps people watching and makes the point for you." },
      { opening: "Leave it where you'll trip over it.", format: "Product demonstration", why: "Gear that's in sight gets used. That's the whole pitch." },
      { opening: "I've started over nine times.", format: "Creator to camera", why: "Most people have. Say it first and they trust the rest." },
    ],
    careful: "No pounds-lost promises, and no before-and-afters unless the platform allows it and the person is real. If a claim needs a study, we ask for the study.",
    ads: ["kettlebell"],
    related: ["health-and-wellness", "consumer-technology"],
  },
  {
    slug: "home-and-lifestyle",
    name: "Home and lifestyle",
    noun: "home and lifestyle brands",
    hook: "Turn off the big light.",
    metaTitle: "Ad creative for home and lifestyle brands",
    metaDescription: "Competitor ad research and original video ads for home, furniture, decor and lifestyle brands that need new creative every month.",
    headline: "Nobody's redoing the whole room tonight.",
    intro: "But they'd buy one good thing for it. We look at how your competitors sell the dream, and find the smaller moment that gets someone to check out.",
    hard: {
      title: "It has to look good and still look real.",
      text: "Too polished and it's a catalog. Too rough and nobody wants it in their house. We aim for the way your place looks when you finally get it right and send someone a picture.",
    },
    look: ["Makeovers, designers or deals: what stays up", "Whether the product is the star or just in the room", "What happens to their ads around the big sale weekends"],
    ideas: [
      { opening: "For the person who says don't get me anything.", format: "Gift angle", why: "Opens up a buyer who'd never search for your product." },
      { opening: "Yes, it fits in a studio.", format: "Product demonstration", why: "Answers the question that stops the order." },
      { opening: "What my living room looked like at 9:01.", format: "Point of view", why: "One minute, one change. They can do that." },
    ],
    careful: "The product in the ad has to be the product in the box. We work from your real photos and check color, size and parts before anything goes out.",
    ads: ["table-lamp"],
    related: ["consumer-technology", "skincare-and-beauty"],
  },
  {
    slug: "consumer-technology",
    name: "Consumer technology",
    noun: "consumer tech brands",
    hook: "It's in the couch. It's always the couch.",
    metaTitle: "Ad creative for consumer technology",
    metaDescription: "Competitor ad research and original video ads for gadgets, devices and apps. Lead with the moment people need it, then the feature.",
    headline: "Nobody buys a feature. They buy the morning it saves.",
    intro: "Your competitors are demoing the app. We check how many of them, and for how long. Then we find the everyday moment nobody's showing.",
    hard: {
      title: "You know too much about your product.",
      text: "So the ad opens on the sensor, the battery and the app. Your customer is standing in the hallway, late, patting their pockets. Start there. The specs can come second.",
    },
    look: ["How long before they show a real person's problem", "Which features everyone repeats", "Comparison ads: who's naming names"],
    ideas: [
      { opening: "You've checked that coat twice.", format: "Problem first", why: "It happened to them this week, so they stay." },
      { opening: "I gave one to my dad. No instructions.", format: "Creator to camera", why: "Proves it's easy without saying the word easy." },
      { opening: "Here's what it can't do.", format: "Straight talk", why: "Say the limit first and people believe the rest." },
    ],
    careful: "We show your real product doing something it can do today. Nothing from the roadmap. If we compare you to someone, your legal team sees it first.",
    ads: ["key-finder"],
    related: ["saas", "fitness"],
  },
  {
    slug: "saas",
    name: "SaaS",
    noun: "software companies",
    hook: "Your glovebox is not a filing system.",
    metaTitle: "Video ad creative for SaaS companies",
    metaDescription: "Competitor ad research and original video ads for funded software companies. Show the problem, then the screen, in under 30 seconds.",
    headline: "Nobody wants a tour of your dashboard.",
    intro: "They want to see their own mess, and then see it gone. We find out how your competitors explain themselves, and who's managed to do it in one line.",
    hard: {
      title: "Your product is a screen. Your customer's problem isn't.",
      text: "So we start off screen, with the paper, the spreadsheet, the group chat. Your product shows up as the answer, on a real screen, doing one thing.",
    },
    look: ["How many lead with a screen recording", "Who they're talking to: the user or the person who signs", "Demo, trial or download: what they ask for first"],
    ideas: [
      { opening: "This is a 14-tab spreadsheet. It runs a company.", format: "Problem first", why: "The right person laughs, then keeps watching." },
      { opening: "Watch the number at the top.", format: "Screen recording", why: "Gives them one thing to follow, so the demo lands." },
      { opening: "Send this to whoever does your invoices.", format: "Spokesperson", why: "The user and the buyer are often two different people." },
    ],
    careful: "Real product, real screens, no customer data. If a number shows up on screen, it's yours and you can back it up.",
    ads: ["receipt-app"],
    related: ["consumer-technology", "professional-services"],
  },
  {
    slug: "professional-services",
    name: "Professional services",
    noun: "professional service firms",
    hook: "What we'd ask before you hire us.",
    metaTitle: "Video ads for professional service firms",
    metaDescription: "Competitor ad research and original video ads for multi-location firms in legal, finance, insurance and healthcare services.",
    headline: "Say the useful thing first.",
    intro: "For bigger firms with a real ad budget, in law, finance, insurance and care. Your competitors are all trusted and experienced. We find out what's left to say.",
    hard: {
      title: "There's nothing to hold up to the camera.",
      text: "You sell judgment, and that doesn't photograph well. So the ad has to show some. One honest answer to a question people are scared to ask does more than a handshake in a lobby.",
    },
    look: ["How many open with the firm's name instead of the customer's problem", "Which questions they answer for free", "Call, form or chat: how they want people to reach them"],
    ideas: [
      { opening: "What we'd ask before you hire us.", format: "Spokesperson", why: "Gives them a way to compare firms, and you wrote it." },
      { opening: "You probably don't need a lawyer for this.", format: "Straight talk", why: "Turning work away is the fastest way to sound honest." },
      { opening: "The letter came on a Tuesday.", format: "Story", why: "Everyone knows that envelope. They want to hear what happened next." },
    ],
    careful: "Law, finance and medical ads have their own rules, state by state. Your compliance team approves every script, and we never use an actor as a client.",
    ads: ["receipt-app"],
    related: ["saas", "health-and-wellness"],
  },
];

export const industryBySlug = (slug: string) => INDUSTRIES.find((i) => i.slug === slug);
