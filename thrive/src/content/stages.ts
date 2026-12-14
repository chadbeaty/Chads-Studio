import type { Stage, StageId } from "./types";

/*
  The developmental framework, birth to 18.

  Milestones are copied verbatim from the CDC "Learn the Signs. Act Early." checklists (fetched 2026-12-14), which list
  things most children (75% or more) can do by an age. We never rephrase them, never score them and never show them as a
  test. Stages without CDC checklists (5 and up) are outlines written by the Thrive team from general developmental
  guidance; they are marked "outline" and need expert review before launch (docs/STATUS.md).
*/

const CDC_NOTE = "Milestones are things most children (75% or more) can do by a certain age (CDC).";
export { CDC_NOTE };

export const STAGES: Stage[] = [
  {
    id: "0-12m",
    label: "Baby (0–12 months)",
    from: 0,
    to: 12,
    status: "outline",
    summary:
      "Babies learn through warm, responsive back-and-forth: you notice what they look at or sound out, and you answer. Faces, voices, touch and routines are the curriculum.",
    encourage: {
      language: "Talk, sing and name things all day; answer coos and babbles like a conversation.",
      emotional: "Comfort quickly and predictably; it builds the trust that later helps with waiting and coping.",
      physical: "Supervised tummy time while awake; floor time to reach, roll and later crawl.",
      cognitive: "Peekaboo, hiding a toy under a cloth, cause-and-effect toys.",
      social: "Lots of face-to-face time and copying each other's expressions.",
    },
    enrichment: ["Board books with faces and real photos", "Simple songs with actions", "Naming feelings out loud as you notice them"],
    sources: ["harvard-serve-return", "aap-literacy-2014"],
  },
  {
    id: "12-24m",
    label: "Young toddler (12–24 months)",
    from: 12,
    to: 24,
    status: "outline",
    summary:
      "Walking, pointing and first words arrive. Toddlers want to copy you, explore everything and do it themselves, while still needing you close by.",
    encourage: {
      language: "Name what they point at and add one word ('ball' → 'big ball').",
      physical: "Walking, climbing low steps with help, pushing and carrying things.",
      independence: "Let them try: feeding with a spoon, helping put toys away.",
      cognitive: "Stacking, filling and dumping, simple shape sorters.",
      executive: "Simple imitation games and short songs with actions.",
    },
    milestones: [
      {
        checklist: "By 2 years",
        sourceId: "cdc-milestones-2y",
        groups: [
          {
            domain: "Social/Emotional",
            items: [
              "Notices when others are hurt or upset, like pausing or looking sad when someone is crying",
              "Looks at your face to see how to react in a new situation",
            ],
          },
          {
            domain: "Language/Communication",
            items: [
              "Points to things in a book when you ask, like “Where is the bear?”",
              "Says at least two words together, like “More milk.”",
              "Points to at least two body parts when you ask him to show you",
              "Uses more gestures than just waving and pointing, like blowing a kiss or nodding yes",
            ],
          },
          {
            domain: "Cognitive",
            items: [
              "Holds something in one hand while using the other hand; for example, holding a container and taking the lid off",
              "Tries to use switches, knobs, or buttons on a toy",
              "Plays with more than one toy at the same time, like putting toy food on a toy plate",
            ],
          },
          { domain: "Movement/Physical", items: ["Kicks a ball", "Runs", "Walks (not climbs) up a few stairs with or without help", "Eats with a spoon"] },
        ],
      },
    ],
    enrichment: ["Follow-the-leader movement", "Sorting laundry by color together", "Reading the same favorite book again (and again)"],
    sources: ["cdc-milestones-2y", "harvard-ef-guide"],
  },
  {
    id: "2-3y",
    label: "Two (2–3 years)",
    from: 24,
    to: 36,
    status: "launch",
    summary:
      "Language takes off: from two-word phrases toward real conversations. Two-year-olds want independence, feel big feelings before they have the words for them, and learn most through play with you.",
    milestones: [
      {
        checklist: "By 30 months",
        sourceId: "cdc-milestones-30m",
        groups: [
          {
            domain: "Social/Emotional",
            items: [
              "Plays next to other children and sometimes plays with them",
              "Shows you what she can do by saying, “Look at me!”",
              "Follows simple routines when told, like helping to pick up toys when you say, “It’s clean-up time.”",
            ],
          },
          {
            domain: "Language/Communication",
            items: [
              "Says about 50 words",
              "Says two or more words together, with one action word, like “Doggie run”",
              "Names things in a book when you point and ask, “What is this?”",
              "Says words like “I,” “me,” or “we”",
            ],
          },
          {
            domain: "Cognitive",
            items: [
              "Uses things to pretend, like feeding a block to a doll as if it were food",
              "Shows simple problem-solving skills, like standing on a small stool to reach something",
              "Follows two-step instructions like “Put the toy down and close the door.”",
              "Shows he knows at least one color, like pointing to a red crayon when you ask, “Which one is red?”",
            ],
          },
          {
            domain: "Movement/Physical",
            items: [
              "Uses hands to twist things, like turning doorknobs or unscrewing lids",
              "Takes some clothes off by himself, like loose pants or an open jacket",
              "Jumps off the ground with both feet",
              "Turns book pages, one at a time, when you read to her",
            ],
          },
        ],
      },
      {
        checklist: "By 3 years",
        sourceId: "cdc-milestones-3y",
        groups: [
          {
            domain: "Social/Emotional",
            items: ["Calms down within 10 minutes after you leave her, like at a childcare drop off", "Notices other children and joins them to play"],
          },
          {
            domain: "Language/Communication",
            items: [
              "Talks with you in conversation using at least two back-and-forth exchanges",
              "Asks “who,” “what,” “where,” or “why” questions, like “Where is mommy/daddy?”",
              "Says what action is happening in a picture or book when asked, like “running,” “eating,” or “playing”",
              "Says first name, when asked",
              "Talks well enough for others to understand, most of the time",
            ],
          },
          { domain: "Cognitive", items: ["Draws a circle, when you show him how", "Avoids touching hot objects, like a stove, when you warn her"] },
          {
            domain: "Movement/Physical",
            items: ["Strings items together, like large beads or macaroni", "Puts on some clothes by himself, like loose pants or a jacket", "Uses a fork"],
          },
        ],
      },
    ],
    encourage: {
      language: "Back-and-forth conversation, asking 'what happens next?' while reading, adding words to what they say.",
      cognitive: "Sorting, matching, simple puzzles, counting real things (three crackers).",
      emotional: "Naming feelings in the moment and showing simple ways to calm down.",
      social: "Taking turns with you before expecting turn-taking with other children.",
      physical: "Running, jumping with two feet, climbing, kicking and throwing; lots of active play every day.",
      independence: "Small real jobs: carrying a napkin, putting on loose clothes, tidying with you.",
      creativity: "Scribbling, singing, everyday pretend (feeding a teddy).",
      executive: "Stop-and-go songs, follow the leader, short waiting games.",
    },
    enrichment: [
      "Make up silly verses to a familiar song together",
      "A 'treasure basket' of safe kitchen objects to explore",
      "Narrate their play like a sports commentator",
    ],
    sources: ["cdc-milestones-30m", "cdc-milestones-3y", "harvard-play-2-3", "harvard-ef-guide", "who-2019-activity"],
  },
  {
    id: "3-4y",
    label: "Three (3–4 years)",
    from: 36,
    to: 48,
    status: "launch",
    summary:
      "Three-year-olds become real conversation partners and pretend players. They start to play with other children, ask endless questions, and are learning to manage feelings and wait, with a lot of help.",
    milestones: [
      {
        checklist: "By 4 years",
        sourceId: "cdc-milestones-4y",
        groups: [
          {
            domain: "Social/Emotional",
            items: [
              "Pretends to be something else during play (teacher, superhero, dog)",
              "Asks to go play with children if none are around, like “Can I play with Alex?”",
              "Comforts others who are hurt or sad, like hugging a crying friend",
              "Avoids danger, like not jumping from tall heights at the playground",
              "Likes to be a “helper”",
              "Changes behavior based on where she is (place of worship, library, playground)",
            ],
          },
          {
            domain: "Language/Communication",
            items: [
              "Says sentences with four or more words",
              "Says some words from a song, story, or nursery rhyme",
              "Talks about at least one thing that happened during her day, like “I played soccer.”",
              "Answers simple questions like “What is a coat for?” or “What is a crayon for?”",
            ],
          },
          {
            domain: "Cognitive",
            items: ["Names a few colors of items", "Tells what comes next in a well-known story", "Draws a person with three or more body parts"],
          },
          {
            domain: "Movement/Physical",
            items: [
              "Catches a large ball most of the time",
              "Serves herself food or pours water, with adult supervision",
              "Unbuttons some buttons",
              "Holds crayon or pencil between fingers and thumb (not a fist)",
            ],
          },
        ],
      },
    ],
    encourage: {
      language: "Talking about the past and future ('what did we do at the park?'), open-ended questions while reading.",
      cognitive: "Counting sets of real objects, simple board games, 'what do you think will happen?' questions.",
      emotional: "Feeling words beyond happy/sad/mad, and practicing a calm-down routine when calm.",
      social: "Pretend play with roles, taking turns, noticing how others feel.",
      physical: "Catching, balancing, climbing, pedaling; active play throughout the day.",
      independence: "Pouring with supervision, dressing, helping set the table.",
      creativity: "Open-ended art, building, music and make-believe with props they invent.",
      executive: "Games with rules that change: Simon Says, freeze dance, 'do the opposite'.",
    },
    enrichment: ["A simple number board game", "Play plans before pretend play", "Cooking a snack together"],
    sources: ["cdc-milestones-4y", "harvard-ef-guide", "aap-power-of-play", "who-2019-activity"],
  },
  {
    id: "4-5y",
    label: "Four (4–5 years)",
    from: 48,
    to: 60,
    status: "launch",
    summary:
      "Four-year-olds tell stories, play by rules with friends, love being helpers and start noticing letters, numbers and rhymes. Self-control and planning grow fast, and so does the wish to do things their own way.",
    milestones: [
      {
        checklist: "By 5 years",
        sourceId: "cdc-milestones-5y",
        groups: [
          {
            domain: "Social/Emotional",
            items: [
              "Follows rules or takes turns when playing games with other children",
              "Sings, dances, or acts for you",
              "Does simple chores at home, like matching socks or clearing the table after eating",
            ],
          },
          {
            domain: "Language/Communication",
            items: [
              "Tells a story she heard or made up with at least two events. For example, a cat was stuck in a tree and a firefighter saved it",
              "Answers simple questions about a book or story after you read or tell it to him",
              "Keeps a conversation going with more than three back-and-forth exchanges",
              "Uses or recognizes simple rhymes (bat-cat, ball-tall)",
            ],
          },
          {
            domain: "Cognitive",
            items: [
              "Counts to 10",
              "Names some numbers between 1 and 5 when you point to them",
              "Uses words about time, like “yesterday,” “tomorrow,” “morning,” or “night”",
              "Pays attention for 5 to 10 minutes during activities. For example, during story time or making arts and crafts (screen time does not count)",
              "Writes some letters in her name",
              "Names some letters when you point to them",
            ],
          },
          { domain: "Movement/Physical", items: ["Buttons some buttons", "Hops on one foot"] },
        ],
      },
    ],
    encourage: {
      language: "Storytelling with a beginning, middle and end; rhymes and sound games; talking about what words mean.",
      cognitive: "Counting and comparing ('which has more?'), patterns, simple predictions and experiments.",
      emotional: "Naming causes of feelings ('you're frustrated because the tower fell'), coping plans, bouncing back after mistakes.",
      social: "Games with rules, solving disagreements with words, seeing another's point of view.",
      physical: "Hopping, skipping, ball skills, balance; at least an hour of energetic play most days.",
      independence: "Regular small chores, simple choices, first money ideas (coins, saving, waiting for something).",
      creativity: "Making up stories, songs and inventions; building with a plan.",
      executive: "Planning before doing, games that need remembering rules, finishing a task they started.",
    },
    enrichment: ["Opposites Bingo", "A 'continue the story' game at dinner", "A three-jar money plan (spend, save, share)"],
    sources: ["cdc-milestones-5y", "harvard-play-4-7", "harvard-ef-guide", "nelp-2008", "who-2019-activity"],
  },
  {
    id: "5-7y",
    label: "Early school years (5–7)",
    from: 60,
    to: 96,
    status: "outline",
    summary:
      "Reading and math take shape at school. At home the biggest wins are still conversation, reading together, active play, friendships and a growing list of real responsibilities.",
    encourage: {
      language: "Reading together even after they can read; talking about books and the news of their day.",
      cognitive: "Board and card games with strategy; noticing math in cooking, shopping and time.",
      emotional: "Coping with disappointment and frustration; talking through mistakes.",
      social: "Friendships, fairness, team games and repairing after conflicts.",
      physical: "An hour of activity a day; riding, swimming, ball games.",
      independence: "A weekly chore, packing their own bag, making small spending choices.",
      creativity: "Projects that take more than one sitting.",
      executive: "Planning tasks, simple checklists, games with complex rules.",
    },
    enrichment: ["Family game night with strategy games", "A small allowance with a savings goal", "Library card and a reading nook"],
    sources: ["harvard-ef-guide", "harvard-play-4-7"],
  },
  {
    id: "8-10y",
    label: "Middle childhood (8–10)",
    from: 96,
    to: 132,
    status: "outline",
    summary:
      "Children build competence: skills they're proud of, friendships that matter, and the ability to plan and stick with things. Your role shifts toward coach.",
    encourage: {
      cognitive: "Curiosity projects, reasoning games, explaining how they solved something.",
      emotional: "Naming worries, problem-solving them together, growing frustration tolerance.",
      social: "Teamwork, empathy, handling peer conflict.",
      independence: "Real responsibilities, money decisions, cooking simple meals.",
      executive: "Organizing homework and time, long-term projects.",
      physical: "Daily active play and sport for fun; sleep and screen routines.",
    },
    enrichment: ["Strategy games and puzzles", "A small business or savings goal", "Learning an instrument or sport for fun"],
    sources: ["harvard-ef-guide"],
  },
  {
    id: "11-12y",
    label: "Preteen (11–12)",
    from: 132,
    to: 156,
    status: "outline",
    summary: "Puberty begins for many. Identity, friendships and independence grow in importance; staying connected matters more than ever.",
    encourage: {
      emotional: "Talking openly about body changes, stress and online life.",
      social: "Friendship skills, standing up for themselves and others.",
      independence: "Managing time, money and simple household tasks on their own.",
      executive: "Goal setting and planning with less help.",
      cognitive: "Debate, deeper reading, how-things-work projects.",
    },
    enrichment: ["Family debates on light topics", "Cooking a family meal", "A first bank account with a parent"],
    sources: ["harvard-ef-guide"],
  },
  {
    id: "13-15y",
    label: "Young teen (13–15)",
    from: 156,
    to: 192,
    status: "outline",
    summary:
      "The teenage brain is built for learning and for taking (some) risks. Teens need growing autonomy with clear, warm limits and adults who listen.",
    encourage: {
      emotional: "Stress management, sleep, asking for help.",
      social: "Healthy relationships, peer pressure, online safety.",
      independence: "Budgeting, part-time responsibilities, self-advocacy at school and the doctor.",
      executive: "Long-term planning, study skills, reflecting on decisions.",
    },
    enrichment: ["Volunteering", "A project they lead", "Learning a practical skill (cooking, repairs)"],
    sources: ["harvard-ef-guide"],
  },
  {
    id: "16-18y",
    label: "Older teen (16–18)",
    from: 192,
    to: 217,
    status: "outline",
    summary: "Preparing for adult life: work, money, relationships, health and purpose, with parents moving from manager to advisor.",
    encourage: {
      independence: "Managing money, appointments, cooking, transport.",
      executive: "Planning for education or work; following through on commitments.",
      social: "Healthy relationships, conflict resolution, leadership.",
      emotional: "Resilience, mental health habits, knowing when to seek help.",
    },
    enrichment: ["A first job or internship", "Running the household for a weekend", "Planning a family trip"],
    sources: ["harvard-ef-guide"],
  },
];

export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s])) as Record<StageId, Stage>;

/** The stage for an age in months. Ages past 18 years stay in the last stage. */
export function stageFor(months: number): Stage {
  return STAGES.find((s) => months >= s.from && months < s.to) ?? STAGES[STAGES.length - 1];
}

export function nextStage(stage: Stage): Stage | undefined {
  const i = STAGES.findIndex((s) => s.id === stage.id);
  return STAGES[i + 1];
}
