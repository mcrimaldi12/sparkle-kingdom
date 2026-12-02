import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { GradeLevel, KingdomState, Pet } from '../types';
import { CHEER_LINES, OOPS_LINES, PETS, PRAISE_SHORT, pickRandom } from '../data/curriculum';
import { playChime, playFanfare, playGentleOops, speakText } from '../utils/audio';

const STORAGE_KEY_V2 = 'sparkleKingdom.v2';
const LEGACY_KEY_V1 = 'sparkleKingdom.v1';

const DEFAULT_STATE: KingdomState = {
  grade: 1,
  stars: 0,
  voice: true,
  sfx: true,
  name: 'Princess',
  companionPetId: 'whiskers',
  selectedRacerId: 'aria-unicorn',
  done: {},
  words: {},
  completedChapters: [],
  racesWon: 0,
  racesPlayed: 0,
  bestSkyScore: 0,
  petTreatsGiven: {},
};

function loadInitialState(): KingdomState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const savedV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (savedV2) {
      return { ...DEFAULT_STATE, ...JSON.parse(savedV2) };
    }
    const legacyV1 = window.localStorage.getItem(LEGACY_KEY_V1);
    if (legacyV1) {
      const parsed = JSON.parse(legacyV1);
      return {
        ...DEFAULT_STATE,
        grade: ([1, 2, 3].includes(parsed.grade) ? parsed.grade : 1) as GradeLevel,
        stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
        voice: typeof parsed.voice === 'boolean' ? parsed.voice : true,
        name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : 'Princess',
        done: parsed.done || {},
        words: parsed.words || {},
      };
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_STATE;
}

export interface ToastNotice {
  id: number;
  title: string;
  subtitle?: string;
  emoji?: string;
  tone?: 'success' | 'oops' | 'unlock';
}

interface KingdomContextValue {
  state: KingdomState;
  unlockedPets: Pet[];
  nextPet: Pet | undefined;
  companionPet: Pet;
  toast: ToastNotice | null;
  confettiBurst: number;
  addStars: (amount: number, silentUnlock?: boolean) => void;
  celebrateRight: (customPraise?: string, starReward?: number) => void;
  encourageOops: (customMessage?: string) => void;
  recordGameComplete: (gameTitle: string, bonusStars?: number) => void;
  recordWordRead: (word: string) => void;
  recordChapterComplete: (chapterId: string, bonusStars?: number) => void;
  recordRaceResult: (won: boolean, starsEarned: number) => void;
  recordSkyScore: (score: number, starsEarned: number) => void;
  givePetTreat: (petId: string) => void;
  setCompanionPet: (petId: string) => void;
  setSelectedRacer: (racerId: string) => void;
  setGrade: (grade: GradeLevel) => void;
  setVoice: (enabled: boolean) => void;
  setSfx: (enabled: boolean) => void;
  setName: (name: string) => void;
  resetProgress: () => void;
  say: (text: string, rate?: number) => void;
  triggerConfetti: () => void;
  showToast: (notice: Omit<ToastNotice, 'id'>, durationMs?: number) => void;
}

const KingdomContext = createContext<KingdomContextValue | null>(null);

export const KingdomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<KingdomState>(loadInitialState);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [confettiBurst, setConfettiBurst] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const unlockedPets = PETS.filter((p) => state.stars >= p.cost);
  const nextPet = PETS.find((p) => state.stars < p.cost);
  const companionPet =
    unlockedPets.find((p) => p.id === state.companionPetId) || unlockedPets[0] || PETS[0];

  const triggerConfetti = useCallback(() => {
    setConfettiBurst((c) => c + 1);
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>, durationMs = 1500) => {
    const id = Date.now() + Math.random();
    setToast({ ...notice, id });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, durationMs);
  }, []);

  const say = useCallback(
    (text: string, rate?: number) => {
      speakText(text, state.voice, rate);
    },
    [state.voice]
  );

  const addStars = useCallback(
    (amount: number, silentUnlock = false) => {
      setState((prev) => {
        const beforeCount = PETS.filter((p) => prev.stars >= p.cost).length;
        const nextStars = prev.stars + amount;
        const afterPets = PETS.filter((p) => nextStars >= p.cost);
        if (!silentUnlock && afterPets.length > beforeCount) {
          const newest = afterPets[afterPets.length - 1];
          window.setTimeout(() => {
            playFanfare(prev.sfx);
            setConfettiBurst((c) => c + 1);
            showToast(
              {
                title: `New Royal Pet: ${newest.name}!`,
                subtitle: `${newest.name} the ${newest.kind} joined your Pet Palace`,
                emoji: newest.emoji,
                tone: 'unlock',
              },
              3200
            );
            speakText(
              `Hooray! You unlocked a new royal friend! ${newest.name} the ${newest.kind}!`,
              prev.voice,
              0.96
            );
          }, 650);
        }
        return { ...prev, stars: nextStars };
      });
    },
    [showToast]
  );

  const celebrateRight = useCallback(
    (customPraise?: string, starReward = 1) => {
      playChime(state.sfx);
      triggerConfetti();
      const praise = customPraise || pickRandom(PRAISE_SHORT);
      showToast({ title: praise, subtitle: `+${starReward} star`, emoji: '⭐', tone: 'success' }, 1200);
      const cheer = Math.random() < 0.55 ? ` ${pickRandom(CHEER_LINES)}` : '';
      speakText(`${praise}${cheer}`, state.voice, 1.0);
      addStars(starReward);
    },
    [addStars, showToast, state.sfx, state.voice, triggerConfetti]
  );

  const encourageOops = useCallback(
    (customMessage?: string) => {
      playGentleOops(state.sfx);
      const msg = customMessage || pickRandom(OOPS_LINES);
      showToast({ title: 'So close!', subtitle: msg, emoji: '💖', tone: 'oops' }, 1300);
      speakText(msg, state.voice, 0.96);
    },
    [showToast, state.sfx, state.voice]
  );

  const recordGameComplete = useCallback(
    (gameTitle: string, bonusStars = 3) => {
      playFanfare(state.sfx);
      triggerConfetti();
      setState((prev) => ({
        ...prev,
        done: { ...prev.done, [gameTitle]: (prev.done[gameTitle] || 0) + 1 },
      }));
      addStars(bonusStars);
      speakText(
        `Royal victory, ${state.name}! You finished ${gameTitle} and earned ${bonusStars} bonus stars!`,
        state.voice,
        0.96
      );
    },
    [addStars, state.name, state.sfx, state.voice, triggerConfetti]
  );

  const recordWordRead = useCallback((word: string) => {
    setState((prev) => ({
      ...prev,
      words: { ...prev.words, [word]: (prev.words[word] || 0) + 1 },
    }));
  }, []);

  const recordChapterComplete = useCallback(
    (chapterId: string, bonusStars = 6) => {
      playFanfare(state.sfx);
      triggerConfetti();
      setState((prev) => ({
        ...prev,
        completedChapters: prev.completedChapters.includes(chapterId)
          ? prev.completedChapters
          : [...prev.completedChapters, chapterId],
      }));
      addStars(bonusStars);
    },
    [addStars, state.sfx, triggerConfetti]
  );

  const recordRaceResult = useCallback(
    (won: boolean, starsEarned: number) => {
      if (won) playFanfare(state.sfx);
      else playChime(state.sfx);
      triggerConfetti();
      setState((prev) => ({
        ...prev,
        racesPlayed: prev.racesPlayed + 1,
        racesWon: prev.racesWon + (won ? 1 : 0),
      }));
      if (starsEarned > 0) addStars(starsEarned);
    },
    [addStars, state.sfx, triggerConfetti]
  );

  const recordSkyScore = useCallback(
    (score: number, starsEarned: number) => {
      playFanfare(state.sfx);
      triggerConfetti();
      setState((prev) => ({
        ...prev,
        bestSkyScore: Math.max(prev.bestSkyScore, score),
      }));
      if (starsEarned > 0) addStars(starsEarned);
    },
    [addStars, state.sfx, triggerConfetti]
  );

  const givePetTreat = useCallback((petId: string) => {
    setState((prev) => ({
      ...prev,
      petTreatsGiven: {
        ...prev.petTreatsGiven,
        [petId]: (prev.petTreatsGiven[petId] || 0) + 1,
      },
    }));
  }, []);

  const setCompanionPet = useCallback((petId: string) => {
    setState((prev) => ({ ...prev, companionPetId: petId }));
  }, []);

  const setSelectedRacer = useCallback((racerId: string) => {
    setState((prev) => ({ ...prev, selectedRacerId: racerId }));
  }, []);

  const setGrade = useCallback((grade: GradeLevel) => {
    setState((prev) => ({ ...prev, grade }));
  }, []);

  const setVoice = useCallback((voice: boolean) => {
    setState((prev) => ({ ...prev, voice }));
  }, []);

  const setSfx = useCallback((sfx: boolean) => {
    setState((prev) => ({ ...prev, sfx }));
  }, []);

  const setName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, name: name.trim() || 'Princess' }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      grade: prev.grade,
      voice: prev.voice,
      sfx: prev.sfx,
      name: prev.name,
    }));
  }, []);

  return (
    <KingdomContext.Provider
      value={{
        state,
        unlockedPets,
        nextPet,
        companionPet,
        toast,
        confettiBurst,
        addStars,
        celebrateRight,
        encourageOops,
        recordGameComplete,
        recordWordRead,
        recordChapterComplete,
        recordRaceResult,
        recordSkyScore,
        givePetTreat,
        setCompanionPet,
        setSelectedRacer,
        setGrade,
        setVoice,
        setSfx,
        setName,
        resetProgress,
        say,
        triggerConfetti,
        showToast,
      }}
    >
      {children}
    </KingdomContext.Provider>
  );
};

export function useKingdom(): KingdomContextValue {
  const ctx = useContext(KingdomContext);
  if (!ctx) throw new Error('useKingdom must be used inside KingdomProvider');
  return ctx;
}
