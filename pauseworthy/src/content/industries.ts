// One page per industry. Each has to say something only true of that industry, or it shouldn't exist.

export type Industry = {
  slug: string;
  name: string;
  /** Used in "video ads for …". */
  noun: string;
  hook: string;
  metaTitle: string;
  metaDescription: string;
  headline: string;
  intro: string;
  hard: { title: string; text: string };
  ideas: { opening: string; format: string; why: string }[];
  send: string[];
  careful: string;
  ads: string[];
  related: string[];
  services?: string[];
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "home-services",
    name: "Home services",
    noun: "home service companies",
    hook: "The bucket is not a repair.",
    metaTitle: "Video ads for home service companies",
    metaDescription:
      "UGC-style video ads for roofers, HVAC, plumbers, painters and remodelers. Scripts, editing and captions done for you, ready for Facebook and Instagram.",
    headline: "Video ads for the trades",
    intro:
      "You're on a roof at seven in the morning. You're not filming content. Tell us the jobs you want more of and the towns you work in, and we'll make ads that bring up the problem before your competitor does.",
    hard: {
      title: "People don't shop for a plumber. They need one.",
      text: "Nobody follows a furnace company for fun. So the ad has to catch them with the problem already in the house: the drip, the noise, the bill. Then it has to make calling you feel like the easy part. We write for that moment and keep your name and your towns on screen.",
    },
    ideas: [
      { opening: "That stain on the ceiling got bigger.", format: "Problem first", why: "They look up. You've got the next ten seconds." },
      { opening: "What your quote should have on it.", format: "Spokesperson", why: "Helps them compare bids, and makes yours the one that explained it." },
      { opening: "We're on your street Thursday.", format: "Local callout", why: "One ad for each town you work in, with only the first line changed." },
    ],
    send: ["Five or six photos of real jobs", "The towns you cover", "The jobs you want more of, and the ones you don't", "Your license number, if your state wants it in ads"],
    careful:
      "Some states want your license number in every ad. Send it and it goes in every ad. If you want a customer on screen, it has to be a real one who said yes.",
    ads: ["roof-leak", "ac-tune-up"],
    related: ["real-estate", "med-spas-and-dentists"],
    services: ["Roofing", "HVAC", "Plumbing", "Electrical", "Painting", "Remodeling", "Landscaping", "Garage doors"],
  },
  {
    slug: "med-spas-and-dentists",
    name: "Med spas and dentists",
    noun: "med spas and dental offices",
    hook: "You've been meaning to book this since spring.",
    metaTitle: "Video ads for med spas and dentists",
    metaDescription:
      "UGC-style video ads for med spas and dental practices. Calm, clear scripts that fill open appointments, with no before-and-after promises.",
    headline: "Video ads that fill the calendar",
    intro:
      "Most people aren't comparing providers. They're putting it off. Good ads for a practice lower the stakes: how long it takes, what it's like, when you're open.",
    hard: {
      title: "You're selling a visit people are a little nervous about.",
      text: "Loud ads make that worse. We write like the person at your front desk talks on a good day. Short lines, plain words, and one clear next step.",
    },
    ideas: [
      { opening: "Here's what happens in the first ten minutes.", format: "Walkthrough", why: "Takes the mystery out. That's usually the thing holding them back." },
      { opening: "You can do this on your lunch break.", format: "Spokesperson", why: "Time is the real objection more often than price." },
      { opening: "We opened up Saturday mornings.", format: "Simple announcement", why: "Opening hours are an offer. Most practices never advertise them." },
    ],
    send: ["Photos of the space and the team", "The treatments you want to fill", "Open days and times", "Anything your compliance person always flags"],
    careful:
      "We don't write result promises or use before-and-afters. Patient stories need that patient's written permission. Some treatments and drug names have extra ad rules, so your practice approves every script before we make it.",
    ads: ["dental-visit", "face-oil"],
    related: ["beauty-and-skincare", "home-services"],
  },
  {
    slug: "ecommerce",
    name: "Ecommerce",
    noun: "online stores",
    hook: "Turn off the big light.",
    metaTitle: "UGC ads for ecommerce brands",
    metaDescription:
      "UGC-style video ads for online stores. Several openings for every product, so you can test on Meta and TikTok without another product shoot.",
    headline: "UGC ads for online stores",
    intro:
      "Your ads don't stop working because the product got worse. They stop because everyone has seen them. You need the next batch ready before this one fades.",
    hard: {
      title: "One winning ad is a good month. Then what?",
      text: "We take the product you're already selling and come at it from different sides: the problem, the gift, the comparison, the unboxing. Same product, new first three seconds. You keep what works and we make more like it.",
    },
    ideas: [
      { opening: "Yes, it fits in a carry-on.", format: "Product demonstration", why: "Answers the question that fills your support inbox." },
      { opening: "For the person who says don't get me anything.", format: "Gift angle", why: "Opens up a buyer who'd never search for your product." },
      { opening: "What comes in the box.", format: "Unboxing", why: "Plain, fast, and it settles the last doubt before checkout." },
    ],
    send: ["Your product page link", "Clean product photos, every side", "Your best reviews and your worst ones", "Any ads that already worked"],
    careful:
      "The product in the ad has to be the product in the box. We work from your real photos and check color, size and parts before anything goes out. Reviews on screen are ones you really got.",
    ads: ["table-lamp", "kettlebell", "lemon-soda"],
    related: ["beauty-and-skincare", "food-and-beverage"],
  },
  {
    slug: "beauty-and-skincare",
    name: "Beauty and skincare",
    noun: "beauty and skincare brands",
    hook: "Read the back of your face oil.",
    metaTitle: "UGC ads for beauty and skincare brands",
    metaDescription:
      "UGC-style video ads for beauty and skincare brands. Texture, routine and ingredient ads with careful claims, made in batches you can test.",
    headline: "UGC ads for beauty and skincare",
    intro:
      "Everyone in your category has a dropper bottle and a woman touching her cheek. The ads that stand out show the texture, the routine, or the label, and get out of the way.",
    hard: {
      title: "The best line is usually the one you can't say.",
      text: "Once an ad says it treats, heals or cures something, you've got a different kind of problem. So we sell what you can show. How it feels. How much you use. What's in it and what isn't.",
    },
    ideas: [
      { opening: "This is how much you need.", format: "Texture close-up", why: "Shows the product working without a single claim." },
      { opening: "Your whole routine could be two things.", format: "Spokesperson", why: "Simple sells to people with a full bathroom shelf." },
      { opening: "Six plants. Name them.", format: "Ingredient demo", why: "Turns a short label into the whole pitch." },
    ],
    send: ["The full ingredient list", "The claims you're allowed to make", "Photos of the packaging and the texture", "Shades or variants that need showing"],
    careful:
      "We never have an AI actor pretend to be a customer with results. If someone says it worked for them, that's a real person, with permission.",
    ads: ["face-oil"],
    related: ["med-spas-and-dentists", "ecommerce"],
  },
  {
    slug: "fitness-and-wellness",
    name: "Fitness and wellness",
    noun: "fitness and wellness brands",
    hook: "This is next to the couch.",
    metaTitle: "Video ads for fitness and wellness brands",
    metaDescription:
      "UGC-style video ads for gyms, trainers, equipment and wellness brands. Honest angles that sell the habit, with no miracle claims.",
    headline: "Video ads for fitness and wellness",
    intro:
      "People know they should work out. Telling them again won't help. Show them the version that fits a Tuesday.",
    hard: {
      title: "The excuse is the competition.",
      text: "Too far, too long, too crowded, too late to start. Each one of those is an ad. We write one for each excuse and you find out which one your people are really using.",
    },
    ideas: [
      { opening: "You have twelve minutes.", format: "Timer on screen", why: "The clock keeps people watching and makes the point for you." },
      { opening: "First day. Here's where you put your stuff.", format: "Walkthrough", why: "Gym nerves are about the locker, not the squat rack." },
      { opening: "Leave it where you'll trip over it.", format: "Product demonstration", why: "Gear that's in sight gets used. That's the whole pitch." },
    ],
    send: ["Photos or phone clips of the space or the gear", "Class times or product specs", "Who it's for, and who it isn't for", "Any claim you have proof for"],
    careful:
      "No before-and-afters and no pounds-lost promises. Ad platforms are strict about both. Supplement claims need real evidence behind them, so send it with the brief.",
    ads: ["kettlebell"],
    related: ["ecommerce", "med-spas-and-dentists"],
  },
  {
    slug: "food-and-beverage",
    name: "Food and beverage",
    noun: "food and beverage brands",
    hook: "It's basically a lemon with a tab.",
    metaTitle: "Video ads for food and beverage brands",
    metaDescription:
      "UGC-style video ads for packaged food and drink brands. First-sip moments, ingredient ads and store-finder ads, made in batches.",
    headline: "Video ads for food and drink brands",
    intro:
      "You've got about a second to make someone thirsty. After that you can tell them what's in it and where to get it.",
    hard: {
      title: "People buy it in a store you don't own.",
      text: "A food ad has two jobs. Make them want it, then make sure they can spot it on a shelf. So the package shows up early, the right way around, and big enough to remember.",
    },
    ideas: [
      { opening: "Three ingredients. Count them.", format: "Product demonstration", why: "A short label is a good story when the rest of the aisle can't tell it." },
      { opening: "What I'd put this on.", format: "Recipe in one shot", why: "One idea they can use tonight beats a list of five." },
      { opening: "Third shelf. Green can.", format: "Store finder", why: "Made for the week you land in a new store." },
    ],
    send: ["Product photos, front and back", "Where it's sold", "What it tastes like, in your words", "The label claims you're cleared to use"],
    careful:
      "We only say what's on your label. Words like healthy and natural come with rules, so we leave them out unless you've cleared them.",
    ads: ["lemon-soda", "friday-takeout"],
    related: ["restaurants-and-hospitality", "ecommerce"],
  },
  {
    slug: "restaurants-and-hospitality",
    name: "Restaurants and hospitality",
    noun: "restaurants and hotels",
    hook: "Friday. 6:40. Nobody wants to cook.",
    metaTitle: "Video ads for restaurants and hospitality",
    metaDescription:
      "UGC-style video ads for restaurants, cafes, bars and hotels. Short local ads for slow nights, new menus and direct orders.",
    headline: "Video ads for restaurants",
    intro:
      "You don't need a brand film. You need the phone to ring on a Tuesday. Short ads, close to home, at the hour people get hungry.",
    hard: {
      title: "The best food ad is worthless two towns over.",
      text: "Your customers live ten minutes away. So we make ads that sound like the neighborhood and run at the right hour, with one thing to do: walk in, book, or call.",
    },
    ideas: [
      { opening: "Here's what's good on a Tuesday.", format: "Point of view", why: "Gives your slowest night its own reason." },
      { opening: "Watch how we make this one.", format: "Hands and food", why: "Your cook's hands beat any stock burger." },
      { opening: "Same menu. No app fee.", format: "Simple announcement", why: "Moves regulars to ordering direct." },
    ],
    send: ["Phone clips from the kitchen. Messy is fine", "The menu, with prices", "Your slow nights", "How you'd rather people order"],
    careful:
      "We work from photos of your real food, never an invented plate. Prices and dates get checked against your menu the day it goes out.",
    ads: ["friday-takeout"],
    related: ["food-and-beverage", "home-services"],
  },
  {
    slug: "real-estate",
    name: "Real estate",
    noun: "real estate agents and teams",
    hook: "Three things to check before the kitchen.",
    metaTitle: "Video ads for real estate agents",
    metaDescription:
      "UGC-style video ads for agents, teams and property managers. Useful, local ads that get you known before someone needs an agent.",
    headline: "Video ads for real estate agents",
    intro:
      "Most people pick the first agent they can think of. The work is being the one they think of, months before they call.",
    hard: {
      title: "Every listing video looks like every other listing video.",
      text: "Drone up, slow kitchen, piano. We start with something useful instead: what to check, what it costs, what you'd warn your sister about. They remember the person who taught them something.",
    },
    ideas: [
      { opening: "Don't open the front door yet.", format: "Spokesperson", why: "A tip they'll repeat at the next showing." },
      { opening: "What $350,000 gets you on this side of town.", format: "Local comparison", why: "Everyone watches this one, even people who aren't moving." },
      { opening: "The form nobody reads at closing.", format: "Explainer", why: "Proves you've done this before, without saying so." },
    ],
    send: ["Listing photos or a phone walkthrough", "The areas you work", "Your license and brokerage details", "The questions you answer every week"],
    careful:
      "Fair housing rules cover ads too. We describe the home, never the kind of person who should live there. Housing ads also have limits on who you can target.",
    ads: ["open-house"],
    related: ["home-services", "restaurants-and-hospitality"],
  },
  {
    slug: "saas-and-technology",
    name: "SaaS and technology",
    noun: "software companies",
    hook: "Your glovebox is not a filing system.",
    metaTitle: "UGC-style video ads for SaaS and apps",
    metaDescription:
      "UGC-style video ads for software and apps. We show the problem, then the screen, in under 30 seconds. Made in batches for testing.",
    headline: "Video ads for software people can't see",
    intro:
      "Nobody wants a tour of your dashboard. They want to see their own mess, and then see it gone.",
    hard: {
      title: "Your product is a screen. Your customer's problem isn't.",
      text: "So we start off screen, with the paper, the spreadsheet, the group chat. Your app shows up as the answer, on a real screen, doing one thing.",
    },
    ideas: [
      { opening: "This is a 14-tab spreadsheet. It runs a company.", format: "Problem first", why: "The right person laughs, then keeps watching." },
      { opening: "Watch the number at the top.", format: "Screen recording", why: "Gives them one thing to follow, so the demo lands." },
      { opening: "Send this to whoever does your invoices.", format: "Spokesperson", why: "The user and the buyer are often two different people." },
    ],
    send: ["A login or a screen recording", "The one thing people love", "What they used before you", "Your free trial or demo link"],
    careful:
      "We show your real product, doing something it can do today. Nothing from the roadmap, and no customer data on screen.",
    ads: ["receipt-app"],
    related: ["ecommerce", "home-services"],
  },
];

export const industryBySlug = (slug: string) => INDUSTRIES.find((i) => i.slug === slug);
