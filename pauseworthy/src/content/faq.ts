import { PROMISE } from "./site";
import { PLANS, money } from "./pricing";

const [test, growth, perf] = PLANS;

export const FAQ: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: "The videos",
    items: [
      {
        q: "What is AI UGC?",
        a: "UGC means user-generated content: video that looks like a person shot it on their phone, not like a commercial. AI UGC uses AI tools to make some or all of that footage. People here still pick the idea, write the script, cut the ad and check it.",
      },
      {
        q: "Do the videos look realistic?",
        a: "Most shots do. Hands, small text and fast movement are still the hard parts, so a person checks every ad and we redo what looks off. If a shot can't be made to look right, we change the shot.",
      },
      {
        q: "Can you make videos using our products?",
        a: "Yes. Send clear photos from a few sides and we work from those. If the product has to be handled a certain way, a short phone clip from you helps a lot.",
      },
      {
        q: "Can you create ads for service businesses?",
        a: "Yes, and we like them. There's no box to open, so we film the problem you fix. The roof repair and AC ads on this site are both that kind.",
      },
      {
        q: "Can we request specific actors?",
        a: "You can ask for an age range, a look, a voice and an accent. You can't ask for a celebrity or a lookalike. If you or someone on your team wants to be on camera, send us the footage and we'll cut it in.",
      },
    ],
  },
  {
    group: "Working together",
    items: [
      {
        q: "How long does production take?",
        a: `Plan on ${PROMISE.turnaround} from the day you approve the scripts. If that's going to change for a big order, we tell you before we start.`,
      },
      {
        q: "Do you offer monthly subscriptions?",
        a: `Yes. ${growth.name} is ${growth.ads} ads a month for ${money(growth.price)}, and ${perf.name} is ${perf.ads} for ${money(perf.price)}. If you'd rather try it first, ${test.name} is ${test.ads} ads for ${money(test.price)}, one time.`,
      },
      {
        q: "Can you create different versions of the same ad?",
        a: "That's the best way to use us. We swap the opening, the middle or the ask and leave the rest alone, so you can tell what made the difference. Each finished version counts as one ad.",
      },
      {
        q: "Can we use the videos in paid advertising?",
        a: "Yes, that's what they're for. We size them for Meta, TikTok and YouTube. The platforms make the final call on what runs, and we can't promise results. Nobody honestly can.",
      },
    ],
  },
  {
    group: "Rights and labels",
    items: [
      {
        q: "Who owns the finished content?",
        a: "The finished ads are yours to use once they're paid for. One thing to know: under current U.S. law, footage made entirely by AI may not get copyright protection, even when you own the files. The exact terms go in your agreement before you pay.",
      },
      {
        q: "How are likeness, voice and usage rights handled?",
        a: "We don't copy a real person's face or voice without their written OK. AI actors are labelled as AI in the ad. We never have one pose as a real customer. Music and footage are cleared for ads.",
      },
    ],
  },
];
