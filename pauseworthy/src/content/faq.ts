import { PROMISE } from "./site";

export type Question = { q: string; a: string; /** Also answered on the home page. Keep it to four. */ home?: true };

export const FAQ: { group: string; items: Question[] }[] = [
  {
    group: "The research",
    items: [
      {
        q: "Does a long-running ad mean it's making money?",
        home: true,
        a: "No, and be careful with anyone who tells you it does. It means they've kept it on. They might be making money. They might be building a name, or nobody's checked it lately. We treat a long run as a reason to look closer, especially when several brands keep the same idea up.",
      },
      {
        q: "Where do you get our competitors' ads?",
        a: "Mostly Meta's Ad Library, which shows every ad a brand has live on Facebook and Instagram right now. Google has a public one too. A person goes through them by hand. We don't scrape, and we don't use logins or data that aren't ours to use.",
      },
      {
        q: "Are you going to copy what they're doing?",
        home: true,
        a: "No. We're looking for the idea behind the ad and the space around it. Scripts, footage, music and design are all new, and built on your product. If you look like your competitor, you're paying to advertise them.",
      },
      {
        q: "What if our competitors barely advertise?",
        a: "Good. That's worth knowing. We'll look at the brands going after the same buyer with a different product, and you'll have more room to work with.",
      },
    ],
  },
  {
    group: "The ads",
    items: [
      {
        q: "Are the ads made with AI?",
        home: true,
        a: "Some of the footage can be. People do the research, pick the idea, write the script, cut the ad and check it. If someone on screen was made with AI, the ad says so. If an idea needs a real person, we use one.",
      },
      {
        q: "Can you work with real creators?",
        a: "Yes, when the idea calls for it. They get paid, they agree in writing to how the footage gets used, and we tell you the cost before we book anyone.",
      },
      {
        q: "Do you run the campaigns too?",
        a: "No. Your team or your agency runs the media. We make the ads, name the files clearly, and tell them what each one is testing.",
      },
      {
        q: "Can you promise results?",
        a: "No. Nobody honestly can. Your price, your page, your targeting and your timing all matter too. We can promise a clear reason for every ad, and enough versions to learn something.",
      },
      {
        q: "Who owns the finished ads?",
        a: "They're yours to use once they're paid for. One thing to know: under current U.S. law, footage made entirely by AI may not get copyright protection, even when you own the files. The exact terms go in your agreement before you pay.",
      },
    ],
  },
  {
    group: "Working together",
    items: [
      {
        q: "Who is this for?",
        a: "Companies doing around $5 million a year or more, or venture-backed, that already spend on ads. Mostly consumer brands right now. If you're earlier than that, we'll tell you, and save you the money.",
      },
      {
        q: "Is the analysis really free?",
        home: true,
        a: `Yes. We don't do one for everybody, though. We read each request and tell you within ${PROMISE.reply} if it's a fit. If it is, you'll have it in ${PROMISE.analysis}. For a few brands we also make a short sample ad. We'll tell you if that's you.`,
      },
      {
        q: "How fast do we get ads?",
        a: `A pilot takes ${PROMISE.pilot}, start to finish. On a monthly plan, new ads start landing in the third week and keep coming from there.`,
      },
    ],
  },
];

/** For search engines. Goes on the one page that shows these questions in full. */
export const faqSchema = (groups: typeof FAQ) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: groups.flatMap((g) => g.items).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
