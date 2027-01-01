export type Service = { slug: string; name: string; line: string; includes: string[]; get: string };

export const SERVICES: Service[] = [
  {
    slug: "competitor-ad-intelligence",
    name: "Competitor ad intelligence",
    line: "We find out what your market keeps paying to run.",
    includes: [
      "Your 5 to 10 closest competitors, picked with you",
      "A read through their live ads in Meta's Ad Library and other public sources",
      "The ones that have been up the longest",
      "The hooks, offers and formats that show up at more than one brand",
      "The openings nobody in your market is using",
    ],
    get: "A report your team can use even if you never hire us.",
  },
  {
    slug: "creative-strategy",
    name: "Creative strategy",
    line: "We turn the research into ideas that are yours.",
    includes: [
      "Original concepts, each tied to something we saw",
      "Scripts, word for word",
      "Three openings for every idea",
      "The customer problem each ad goes after",
      "Versions for different buyers",
    ],
    get: "Scripts you approve before anything gets made, with the reason behind each one.",
  },
  {
    slug: "video-production",
    name: "Video production",
    line: "We make the finished ads.",
    includes: [
      "UGC-style ads and spokesperson ads",
      "Product demonstrations and lifestyle ads",
      "AI talent, licensed footage, real creators, or a mix. Whatever fits the idea",
      "Editing, captions, sound and sizing for each platform",
      "Several versions of every ad",
    ],
    get: "Files ready to upload, named so your media buyer knows what's what.",
  },
  {
    slug: "ongoing-creative",
    name: "Ongoing creative",
    line: "We do it again every month.",
    includes: [
      "A fresh look at your competitors",
      "New concepts from what changed, and from your own results",
      "New openings for the ads that are working",
      "Replacements for the ones wearing out",
      "Everything delivered on a schedule, in one place",
    ],
    get: "New ads every month, and a reason for every one.",
  },
];

// The eight steps of a job, grouped the way it feels from the client's side.
export const STEPS: { name: string; line: string; steps: { name: string; text: string }[] }[] = [
  {
    name: "We look",
    line: "Before anyone writes a word.",
    steps: [
      { name: "Get to know you", text: "Your product, your customers, and what you've already tried. A short call and your website usually cover it." },
      { name: "Pick the competitors", text: "Five to ten brands going after the same buyer. You check the list, because you know who keeps you up at night." },
      { name: "Go through their ads", text: "A person reads through what each one has live right now, using Meta's Ad Library and other public ad libraries." },
      { name: "Mark what stays up", text: "Which ads have been running the longest. Which hooks, offers and formats keep coming back." },
    ],
  },
  {
    name: "We think",
    line: "Same research, different answer.",
    steps: [
      { name: "Find the pattern, and the gap", text: "What several brands keep choosing, and what nobody's saying. Both matter. One tells you what people will sit through. The other tells you how to stand out." },
      { name: "Write original ads", text: "Concepts and scripts built on your product and your customers. We never copy a competitor's script, footage or look. You approve every script." },
    ],
  },
  {
    name: "We make",
    line: "Then it goes to your media team.",
    steps: [
      { name: "Produce the ads", text: "AI talent, licensed footage, real creators, or a mix. We pick what the idea needs. A person checks every ad before you see it." },
      { name: "Hand over the ads and the reasons", text: "Finished files, sized and labelled, with the research and the thinking behind each one. Your team knows what each ad is testing." },
    ],
  },
];

// What a public ad library shows for ordinary ads in the US. Checked against Meta's own pages on 2027-01-01; the sources
// are in docs/MARKET.md. Recheck before changing these.
export const CAN_SEE = ["Every ad a brand has live on Meta right now", "The day each one started running", "The hook, the offer and the format", "When an ad is running in several versions", "Ideas that more than one brand keeps using"];
export const CANT_SEE = ["What they spend on it", "What it sells, or what a customer costs them", "Who it's aimed at", "Ads they've already turned off"];
