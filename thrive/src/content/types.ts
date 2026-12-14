/*
  The content model. Everything a parent sees about an activity, a stage or a source is typed here, so the app,
  the tests and the reviewers all read the same shapes.
*/

export const PILLARS = [
  "cognitive",
  "language",
  "emotional",
  "social",
  "physical",
  "independence",
  "creativity",
  "executive",
] as const;
export type PillarId = (typeof PILLARS)[number];

/**
 * Evidence classes, strongest first. See docs/EVIDENCE.md.
 *  strong   – multiple high-quality studies, or established authoritative guidance that recommends this kind of activity.
 *  moderate – relevant research (e.g. one or two trials, or trials in a related setting) with real limitations.
 *  emerging – promising but thin: single studies, lab tasks, or mainly correlational evidence.
 *  expert   – age-appropriate with a plausible purpose, but no direct evidence that this activity changes the outcome.
 */
export const EVIDENCE_CLASSES = ["strong", "moderate", "emerging", "expert"] as const;
export type EvidenceClass = (typeof EVIDENCE_CLASSES)[number];

/** What kind of study or document a source is. Drives the "does this show cause?" label. */
export type SourceKind =
  | "guidance" // guidance or policy from an authoritative body (AAP, CDC, WHO, Harvard Center)
  | "meta-analysis"
  | "review"
  | "rct" // randomized or controlled trial
  | "experiment" // lab experiment with random assignment, usually short-term
  | "longitudinal" // follows children over time; associations, not proof of cause
  | "report";

export type Source = {
  id: string;
  kind: SourceKind;
  /** Short author list, e.g. "Mol, Bus & de Jong". */
  authors: string;
  /** Publication year, or "n.d." for a web page with no date. */
  year: number | "n.d.";
  title: string;
  /** Journal, publisher or organization. */
  venue: string;
  /** Plain-language description of the study design and sample. */
  design: string;
  /** What it found, in plain words, including its limits. */
  finding: string;
  /** True only when the design supports a cause-and-effect claim (trials, meta-analyses of trials). */
  causal: boolean;
  doi?: string;
  url: string;
  /** Date the reference (DOI/URL and title) was last checked against the publisher. */
  checked: string;
};

export type MaterialTag =
  | "none"
  | "paper-crayons"
  | "books"
  | "ball"
  | "kitchen"
  | "outdoors"
  | "music"
  | "blocks"
  | "toys"
  | "water"
  | "dice-cards"
  | "coins"
  | "laundry";

export type Interest =
  | "animals"
  | "vehicles"
  | "building"
  | "art"
  | "music"
  | "nature"
  | "pretend"
  | "sports"
  | "books"
  | "cooking"
  | "science"
  | "dance";

export const INTERESTS: Interest[] = [
  "animals",
  "vehicles",
  "building",
  "art",
  "music",
  "nature",
  "pretend",
  "sports",
  "books",
  "cooking",
  "science",
  "dance",
];

/** The little line drawing shown with an activity. */
export type Motif =
  | "book"
  | "ball"
  | "blocks"
  | "note"
  | "bowl"
  | "leaf"
  | "crayon"
  | "face"
  | "hands"
  | "dice"
  | "cup"
  | "sock"
  | "coin"
  | "glass"
  | "puzzle"
  | "moon"
  | "chat"
  | "paw"
  | "heart"
  | "balloon"
  | "star"
  | "sun"
  | "box"
  | "plant";

/**
 * milestone  – supports skills most children are building at this age (CDC milestone areas).
 * enrichment – a good extra opportunity; nothing is behind if you skip it.
 * challenge  – optional stretch for a child who is ready and enjoying it.
 */
export type ActivityKind = "milestone" | "enrichment" | "challenge";

export type Activity = {
  id: string;
  title: string;
  /** Inclusive age range in months. */
  ages: [number, number];
  pillar: PillarId;
  /** Other pillars this also gives practice in (shown, and counted at half weight in progress). */
  also?: PillarId[];
  /** The specific skill practiced. */
  skill: string;
  /** One line for parents: why bother. Never a promise of an outcome. */
  why: string;
  steps: string[];
  minutes: number;
  frequency: string;
  materials: string[];
  needs: MaterialTag[];
  setting: "indoor" | "outdoor" | "either";
  /** The learning opportunity, described honestly. */
  learning: string;
  evidence: {
    class: EvidenceClass;
    /** What the research does and does not show, including skill-matters vs activity-works and correlation vs cause. */
    note: string;
    sources: string[];
  };
  safety: string[];
  supervision: "close" | "nearby";
  /** Progression: how to make it easier or harder. */
  levels?: { easier?: string; harder?: string };
  interests: Interest[];
  kind: ActivityKind;
  art: Motif;
  /** Date the content was last drafted or revised by the Thrive team (internal; not an expert review). */
  updated: string;
};

export type ReviewRecord = {
  activityId: string;
  reviewer: string;
  credentials: string;
  /** Reviewer's independence statement, e.g. "No financial relationship with Thrive beyond a review fee." */
  independence: string;
  decision: "approved" | "changes-requested" | "rejected";
  /** Checklist items confirmed (see docs/REVIEW.md). */
  confirmed: string[];
  notes: string;
  date: string;
};

export type StageId =
  | "0-12m"
  | "12-24m"
  | "2-3y"
  | "3-4y"
  | "4-5y"
  | "5-7y"
  | "8-10y"
  | "11-12y"
  | "13-15y"
  | "16-18y";

export type MilestoneGroup = {
  /** The CDC's own domain heading, kept verbatim. */
  domain: "Social/Emotional" | "Language/Communication" | "Cognitive" | "Movement/Physical";
  items: string[];
};

export type Stage = {
  id: StageId;
  label: string;
  /** Inclusive start, exclusive end, in months. */
  from: number;
  to: number;
  /** "launch" stages have activities; "outline" stages are roadmap outlines awaiting expert review and content. */
  status: "launch" | "outline";
  summary: string;
  /** Typical milestones, verbatim from the CDC checklists where they exist, with the checklist they come from. */
  milestones?: { checklist: string; sourceId: string; groups: MilestoneGroup[] }[];
  /** Skills worth encouraging now, per pillar. Plain language, not a checklist to pass. */
  encourage: Partial<Record<PillarId, string>>;
  /** Enrichment ideas parents can try (optional). */
  enrichment: string[];
  sources: string[];
};
