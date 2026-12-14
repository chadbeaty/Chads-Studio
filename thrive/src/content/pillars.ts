import type { PillarId } from "./types";

export type Pillar = { id: PillarId; name: string; short: string; about: string; skills: string[] };

export const PILLAR_INFO: Record<PillarId, Pillar> = {
  cognitive: {
    id: "cognitive",
    name: "Thinking",
    short: "Thinking & reasoning",
    about: "Reasoning, memory, curiosity, problem-solving and early math.",
    skills: ["Reasoning", "Memory", "Curiosity", "Problem-solving", "Early math", "Critical thinking"],
  },
  language: {
    id: "language",
    name: "Language",
    short: "Language & communication",
    about: "Vocabulary, reading, storytelling, listening, expressing ideas and conversation.",
    skills: ["Vocabulary", "Reading", "Storytelling", "Listening", "Expressing ideas", "Conversation"],
  },
  emotional: {
    id: "emotional",
    name: "Feelings",
    short: "Emotional intelligence",
    about: "Understanding and managing feelings, empathy, patience and bouncing back.",
    skills: ["Emotional regulation", "Empathy", "Resilience", "Patience", "Self-awareness"],
  },
  social: {
    id: "social",
    name: "People",
    short: "Social intelligence",
    about: "Cooperation, friendship, solving conflicts, confidence and seeing others' point of view.",
    skills: ["Cooperation", "Friendships", "Conflict resolution", "Leadership", "Confidence", "Perspective-taking"],
  },
  physical: {
    id: "physical",
    name: "Body",
    short: "Physical development",
    about: "Coordination, balance, strength, movement and healthy habits.",
    skills: ["Coordination", "Balance", "Strength", "Movement", "Healthy habits"],
  },
  independence: {
    id: "independence",
    name: "Doing it myself",
    short: "Independence & life skills",
    about: "Responsibility, self-care, decisions, chores, money ideas and practical skills.",
    skills: ["Responsibility", "Self-care", "Decision-making", "Chores", "Money concepts", "Practical life skills"],
  },
  creativity: {
    id: "creativity",
    name: "Imagination",
    short: "Creativity & exploration",
    about: "Imagination, art, music, experimenting and inventing.",
    skills: ["Imagination", "Art", "Music", "Experimentation", "Curiosity", "Innovation"],
  },
  executive: {
    id: "executive",
    name: "Focus",
    short: "Executive function",
    about: "Focus, working memory, impulse control, planning and finishing what you start.",
    skills: ["Focus", "Working memory", "Impulse control", "Planning", "Self-regulation", "Completing tasks"],
  },
};

export const PILLAR_ORDER: PillarId[] = ["language", "cognitive", "executive", "emotional", "social", "physical", "independence", "creativity"];
