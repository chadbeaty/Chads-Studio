/** What an independent reviewer confirms before an activity can carry the seal. Mirrors docs/REVIEW.md. */
export const REVIEW_CHECKLIST = [
  { id: "age", text: "The age range is developmentally appropriate." },
  { id: "safety", text: "Safety notes and supervision level are adequate for the age range." },
  { id: "instructions", text: "Instructions are clear and a parent could do this in the stated time." },
  { id: "sources", text: "Each cited source exists and says what the summary says it says." },
  { id: "class", text: "The evidence class is fair: it doesn't confuse 'this skill matters' with 'this activity builds it'." },
  { id: "claims", text: "No wording promises outcomes or implies the child will be smarter, ahead, or guaranteed anything." },
  { id: "inclusive", text: "It works for different families (language, income, disability, family structure) or says how to adapt." },
] as const;
