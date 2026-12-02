export type GradeLevel = 1 | 2 | 3;

export type AppSection = 'castle' | 'racing' | 'adventures' | 'learning' | 'pets';

export type LearningActivityId =
  | 'magic-words'
  | 'kitten-calls'
  | 'castle-sentences'
  | 'fairy-fill'
  | 'story-scrolls'
  | 'jewel-match'
  | 'add'
  | 'sub'
  | 'place-value'
  | 'tens-add'
  | 'missing'
  | 'compare'
  | 'story-math'
  | 'mix';

export interface Pet {
  id: string;
  emoji: string;
  name: string;
  kind: string;
  cost: number;
  sound: string;
  favoriteTreat: string;
  trait: string;
}

export interface PrincessRacer {
  id: string;
  name: string;
  mountName: string;
  mountType: 'unicorn' | 'pegasus' | 'pony' | 'dragon';
  dressColor: string;
  accentColor: string;
  maneColor: string;
  speedRating: number;
  boostRating: number;
  unlockStars: number;
  tagline: string;
}

export interface StoryItem {
  text: string;
  question: string;
  answers: [string, string, string]; // index 0 is correct
}

export interface MathProblem {
  question: string;
  answer: string | number;
  options: (string | number)[];
  speak: string;
  visualType?: 'cups' | 'sub' | 'tens' | 'coins' | 'count' | 'compare' | 'none';
  visualA?: number;
  visualB?: number;
  visualEmoji?: string;
  isWordProblem?: boolean;
  hint?: string;
}

export interface AdventureChoice {
  label: string;
  flavorOutcome: string;
  bonusEmoji: string;
}

export interface AdventureStage {
  id: string;
  location: string;
  speaker: string;
  speakerEmoji: string;
  storyText: string;
  branchChoices?: [AdventureChoice, AdventureChoice];
  challengeKind: 'sight-hear' | 'math-add' | 'math-missing' | 'sentence-order' | 'math-compare' | 'fill-word' | 'story-riddle' | 'math-tens';
  challengeIntro: string;
  successLine: string;
}

export interface AdventureChapter {
  id: string;
  number: number;
  title: string;
  realm: string;
  summary: string;
  relicName: string;
  relicEmoji: string;
  themeColor: string;
  mapPin: { x: number; y: number }; // percentage coordinates on adventure map
  stages: AdventureStage[];
}

export interface KingdomState {
  grade: GradeLevel;
  stars: number;
  voice: boolean;
  sfx: boolean;
  name: string;
  companionPetId: string;
  selectedRacerId: string;
  done: Record<string, number>;
  words: Record<string, number>;
  completedChapters: string[];
  racesWon: number;
  racesPlayed: number;
  bestSkyScore: number;
  petTreatsGiven: Record<string, number>;
}
