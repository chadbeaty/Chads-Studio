/*
  One parenting tip a day. Short, kind, practical, and tied to a source. No guilt, no "you should have".
  `minAge`/`maxAge` in months.
*/
export type Tip = { id: string; text: string; source: string; minAge: number; maxAge: number };

export const TIPS: Tip[] = [
  { id: "turns", text: "Count the turns, not the words. A back-and-forth chat about one thing beats a long talk.", source: "romeo-2018", minAge: 0, maxAge: 216 },
  { id: "serve", text: "When they point or show you something, that's a 'serve'. Look, name it, and wait for their reply.", source: "harvard-serve-return", minAge: 0, maxAge: 72 },
  { id: "reread", text: "Reading the same book again is fine. Repeats help children predict, join in and learn new words.", source: "aap-literacy-2014", minAge: 12, maxAge: 72 },
  { id: "effort-praise", text: "Praise what they did (\"you kept trying\") more than who they are (\"you're so smart\").", source: "gunderson-2013", minAge: 12, maxAge: 216 },
  { id: "name-feeling", text: "Naming a feeling out loud (\"you look frustrated\") is often the fastest way to calm it.", source: "havighurst-2010", minAge: 18, maxAge: 216 },
  { id: "promise", text: "Keep small promises. Children wait more patiently for adults they can count on.", source: "kidd-2013", minAge: 24, maxAge: 96 },
  { id: "screens", text: "Keep meals and the hour before bed screen-free. It protects sleep and conversation.", source: "aap-media-2016", minAge: 24, maxAge: 216 },
  { id: "sleep", text: "Children 3 to 5 need about 10 to 13 hours of sleep a day, naps included.", source: "paruthi-2016-sleep", minAge: 36, maxAge: 72 },
  { id: "sleep-toddler", text: "Toddlers need about 11 to 14 hours of sleep a day, naps included.", source: "paruthi-2016-sleep", minAge: 12, maxAge: 36 },
  { id: "move", text: "Little bodies need to move a lot: about three hours of varied activity across the day for 3- and 4-year-olds.", source: "who-2019-activity", minAge: 36, maxAge: 60 },
  { id: "count-things", text: "Count real things you can see: \"three ducks!\" That helps numbers mean something.", source: "gunderson-levine-2011", minAge: 18, maxAge: 72 },
  { id: "step-back", text: "Lead less as they grow. Set up the game, then let them run it.", source: "harvard-play-4-7", minAge: 48, maxAge: 96 },
  { id: "space-words", text: "Use space words in everyday talk: under, behind, corner, curved, taller.", source: "pruden-2011", minAge: 18, maxAge: 72 },
  { id: "tiny-taste", text: "A tiny taste of a new food, offered calmly for many days in a row, works better than pressure.", source: "wardle-2003", minAge: 24, maxAge: 84 },
  { id: "reminisce", text: "Tonight, talk about one thing you did today together. Ask \"what else?\" and \"how did that feel?\"", source: "reese-2007", minAge: 24, maxAge: 96 },
  { id: "guided", text: "The sweet spot is guided play: they lead, you add a question or a small challenge.", source: "skene-2022", minAge: 24, maxAge: 96 },
  { id: "not-a-test", text: "Milestones are a guide, not a test. If something worries you, your pediatrician is the right person to ask.", source: "zubler-2022", minAge: 0, maxAge: 72 },
  { id: "missed-day", text: "Brains are built in everyday back-and-forth: answering a babble, a question, a pointed finger. Those moments happen all day, so a missed activity costs nothing.", source: "harvard-serve-return", minAge: 0, maxAge: 216 },
];
