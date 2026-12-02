import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Check,
  RotateCcw,
  Trophy,
  Undo2,
  Volume2,
} from 'lucide-react';
import { LearningActivityId, MathProblem, StoryItem } from '../types';
import { useKingdom } from '../context/KingdomContext';
import { ASSETS } from '../data/assets';
import {
  SENTENCES,
  SIGHT_WORDS,
  STORIES,
  generateMathProblem,
  pickRandom,
  shuffleArray,
} from '../data/curriculum';
import { playChime, playTone } from '../utils/audio';

interface LearningHubProps {
  initialActivity?: LearningActivityId | null;
  onClearInitial?: () => void;
}

interface ActivityMeta {
  id: LearningActivityId;
  title: string;
  subtitle: string;
  emoji: string;
  category: 'reading' | 'math';
}

const READING_GAMES: ActivityMeta[] = [
  { id: 'magic-words', title: 'Magic Words', subtitle: 'Sight-word flash cards', emoji: '🪄', category: 'reading' },
  { id: 'kitten-calls', title: 'Kitten Calls', subtitle: 'Hear a word, tap it', emoji: '🐱', category: 'reading' },
  { id: 'castle-sentences', title: 'Castle Sentences', subtitle: 'Build a sentence in order', emoji: '🏰', category: 'reading' },
  { id: 'fairy-fill', title: 'Fairy Fill-In', subtitle: 'Complete the missing word', emoji: '🧚', category: 'reading' },
  { id: 'story-scrolls', title: 'Story Scrolls', subtitle: 'Read a tale & answer', emoji: '📜', category: 'reading' },
  { id: 'jewel-match', title: 'Jewel Match', subtitle: 'Sight-word memory pairs', emoji: '💎', category: 'reading' },
];

const MATH_GAMES: ActivityMeta[] = [
  { id: 'add', title: 'Cupcake Adding', subtitle: 'Addition with visuals', emoji: '🧁', category: 'math' },
  { id: 'sub', title: 'Puppy Take-Away', subtitle: 'Subtraction practice', emoji: '🐶', category: 'math' },
  { id: 'place-value', title: 'Tens, Ones & Coins', subtitle: 'Place value & royal coins', emoji: '🪙', category: 'math' },
  { id: 'tens-add', title: 'Big Round Numbers', subtitle: '20 + 30 & 100s', emoji: '🎀', category: 'math' },
  { id: 'missing', title: 'Mystery Number', subtitle: '7 + □ = 12', emoji: '🔍', category: 'math' },
  { id: 'compare', title: 'Bigger or Smaller', subtitle: 'Compare with > < =', emoji: '🐊', category: 'math' },
  { id: 'story-math', title: 'Pet Word Problems', subtitle: 'Real storybook math', emoji: '🐾', category: 'math' },
  { id: 'mix', title: 'Princess Challenge', subtitle: 'Mixed royal mastery', emoji: '👑', category: 'math' },
];

export const LearningHub: React.FC<LearningHubProps> = ({
  initialActivity,
  onClearInitial,
}) => {
  const {
    state,
    celebrateRight,
    encourageOops,
    recordGameComplete,
    recordWordRead,
    addStars,
    say,
  } = useKingdom();

  const [tab, setTab] = useState<'all' | 'reading' | 'math'>('all');
  const [activeId, setActiveId] = useState<LearningActivityId | null>(initialActivity || null);

  // Round session state
  const [roundIdx, setRoundIdx] = useState(0);
  const [totalRounds, setTotalRounds] = useState(8);
  const [finished, setFinished] = useState(false);
  const [wrongKey, setWrongKey] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  // Per-mode state
  const [wordList, setWordList] = useState<string[]>([]);
  const [targetWord, setTargetWord] = useState('');
  const [wordOptions, setWordOptions] = useState<string[]>([]);

  const [sentenceTarget, setSentenceTarget] = useState<string[]>([]);
  const [sentencePool, setSentencePool] = useState<{ text: string; id: number }[]>([]);
  const [builtIds, setBuiltIds] = useState<number[]>([]);

  const [fillDisplay, setFillDisplay] = useState('');
  const [fillSpeak, setFillSpeak] = useState('');
  const [fillFull, setFillFull] = useState('');

  const [storyList, setStoryList] = useState<StoryItem[]>([]);
  const [storyOpts, setStoryOpts] = useState<string[]>([]);

  const [memCards, setMemCards] = useState<{ id: number; word: string; gem: string; matched: boolean }[]>([]);
  const [memOpen, setMemOpen] = useState<number[]>([]);

  const [mathProb, setMathProb] = useState<MathProblem | null>(null);

  const setupRound = useCallback(
    (id: LearningActivityId, index: number, currentWords?: string[], currentStories?: StoryItem[]) => {
      const g = state.grade;
      setWrongKey(null);
      setLocked(false);

      if (id === 'magic-words') {
        const list = currentWords || wordList;
        setTargetWord(list[index % list.length] || SIGHT_WORDS[g][0]);
      } else if (id === 'kitten-calls') {
        const all = SIGHT_WORDS[g];
        const w = pickRandom(all);
        const opts = shuffleArray([w, ...shuffleArray(all.filter((x) => x !== w)).slice(0, 3)]);
        setTargetWord(w);
        setWordOptions(opts);
        window.setTimeout(() => say(w, 0.85), 250);
      } else if (id === 'castle-sentences') {
        const sent = pickRandom(SENTENCES[g]);
        const tokens = sent.split(' ');
        setSentenceTarget(tokens);
        setSentencePool(shuffleArray(tokens.map((text, idx) => ({ text, id: idx }))));
        setBuiltIds([]);
      } else if (id === 'fairy-fill') {
        const sent = pickRandom(SENTENCES[g]);
        const tokens = sent.split(' ');
        const candidates = tokens
          .map((raw, idx) => ({ clean: raw.replace(/[.,!?]/g, ''), raw, idx }))
          .filter((t) => t.clean.length >= 3);
        const chosen = pickRandom(candidates.length ? candidates : [{ clean: tokens[0], raw: tokens[0], idx: 0 }]);
        const punct = chosen.raw.slice(chosen.clean.length);
        setFillDisplay(tokens.map((t, j) => (j === chosen.idx ? `______${punct}` : t)).join(' '));
        setFillSpeak(tokens.map((t, j) => (j === chosen.idx ? 'blank' : t)).join(' '));
        setFillFull(sent);
        setTargetWord(chosen.clean);
        const others = shuffleArray(
          SIGHT_WORDS[g].filter((w) => w.toLowerCase() !== chosen.clean.toLowerCase())
        ).slice(0, 3);
        setWordOptions(shuffleArray([chosen.clean, ...others]));
      } else if (id === 'story-scrolls') {
        const list = currentStories || storyList;
        const item = list[index % list.length];
        if (item) {
          setStoryOpts(shuffleArray(item.answers));
        }
      } else if (id !== 'jewel-match') {
        setMathProb(generateMathProblem(id, g));
      }
    },
    [say, state.grade, storyList, wordList]
  );

  const launchActivity = useCallback(
    (id: LearningActivityId) => {
      const g = state.grade;
      setActiveId(id);
      setRoundIdx(0);
      setFinished(false);
      setWrongKey(null);
      setLocked(false);

      if (id === 'jewel-match') {
        const pairCount = g === 1 ? 4 : 6;
        const chosen = shuffleArray(SIGHT_WORDS[g]).slice(0, pairCount);
        const gems = ['💎', '💖', '🌸', '⭐', '🦋', '👑'];
        const deck = shuffleArray([...chosen, ...chosen]).map((word, idx) => ({
          id: idx,
          word,
          gem: gems[idx % gems.length],
          matched: false,
        }));
        setMemCards(deck);
        setMemOpen([]);
        setTotalRounds(pairCount);
        return;
      }

      const rounds =
        id === 'story-scrolls'
          ? Math.min(5, STORIES[g].length)
          : id === 'castle-sentences'
          ? 6
          : 8;
      setTotalRounds(rounds);

      const shuffledWords = shuffleArray(SIGHT_WORDS[g]).slice(0, rounds);
      const shuffledStories = shuffleArray(STORIES[g]);
      setWordList(shuffledWords);
      setStoryList(shuffledStories);
      setupRound(id, 0, shuffledWords, shuffledStories);
    },
    [setupRound, state.grade]
  );

  useEffect(() => {
    if (initialActivity) {
      launchActivity(initialActivity);
      onClearInitial?.();
    }
  }, [initialActivity, launchActivity, onClearInitial]);

  const activeMeta = [...READING_GAMES, ...MATH_GAMES].find((g) => g.id === activeId);

  const advanceOrFinish = (nextIdx: number) => {
    if (!activeId || !activeMeta) return;
    if (nextIdx >= totalRounds) {
      setFinished(true);
      recordGameComplete(activeMeta.title, 3);
      return;
    }
    setRoundIdx(nextIdx);
    setupRound(activeId, nextIdx);
  };

  // Active Game Runner
  if (activeId && activeMeta) {
    const progressPct = finished
      ? 100
      : Math.round(((roundIdx + 1) / Math.max(1, totalRounds)) * 100);

    return (
      <div className="max-w-3xl mx-auto space-y-6 pb-14">
        {/* Game Header */}
        <div className="bg-white rounded-2xl border border-[#EAE2EC] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#5E496A] hover:text-[#2D1B36] hover:bg-[#FAF8F5] rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              All Games
            </button>
            <div className="h-6 w-px bg-[#EAE2EC]" aria-hidden="true" />
            <div className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden="true">
                {activeMeta.emoji}
              </span>
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#2D1B36]">
                {activeMeta.title}
              </h1>
            </div>
          </div>

          {activeId !== 'jewel-match' && !finished && (
            <div className="flex items-center gap-3 min-w-[160px]">
              <span className="text-xs font-bold text-[#5E496A] tabular-nums">
                {roundIdx + 1} / {totalRounds}
              </span>
              <div className="flex-1 h-2.5 bg-[#F3ECF6] rounded-full overflow-hidden min-w-[100px]">
                <div
                  className="h-full bg-[#C92A76] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Finished Celebration */}
        {finished ? (
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-8 sm:p-10 text-center space-y-5 animate-pop">
            <div className="w-20 h-20 rounded-2xl bg-[#FEF3C7] text-[#D9920B] mx-auto flex items-center justify-center">
              <Trophy className="w-10 h-10" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0E9F8B]">Royal Victory!</p>
              <h2 className="font-display text-3xl font-bold text-[#2D1B36] mt-1">
                Fantastic work, {state.name}!
              </h2>
              <p className="text-base text-[#5E496A] mt-2">
                You completed <strong>{activeMeta.title}</strong> and earned{' '}
                <strong className="text-[#D9920B]">+3 Bonus Stars</strong>!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => launchActivity(activeId)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="px-6 py-3 text-sm font-bold text-[#2D1B36] bg-[#FAF8F5] hover:bg-[#F3ECF6] border border-[#EAE2EC] rounded-xl cursor-pointer"
              >
                Pick Another Game
              </button>
            </div>
          </div>
        ) : activeId === 'magic-words' ? (
          /* 1. Magic Words Flash Cards */
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-8 sm:p-10 text-center space-y-6">
            <p className="text-sm font-semibold text-[#5E496A]">
              Read this Grade {state.grade} sight word out loud!
            </p>
            <div className="font-display text-5xl sm:text-7xl font-bold text-[#2D1B36] py-4 tracking-tight">
              {targetWord}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => say(targetWord, 0.82)}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                Hear Word
              </button>
              <button
                type="button"
                disabled={locked}
                onClick={() => {
                  setLocked(true);
                  recordWordRead(targetWord);
                  celebrateRight();
                  window.setTimeout(() => advanceOrFinish(roundIdx + 1), 1100);
                }}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-base font-bold text-white bg-[#0E9F8B] hover:bg-[#0B7F6F] rounded-xl cursor-pointer"
              >
                <Check className="w-5 h-5" />
                I Read It!
              </button>
            </div>
          </div>
        ) : activeId === 'kitten-calls' ? (
          /* 2. Kitten Calls */
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-8 text-center space-y-6">
            <div className="text-5xl" aria-hidden="true">
              🐱
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#2D1B36]">
                Whiskers says a word. Tap it!
              </h2>
              <button
                type="button"
                onClick={() => say(targetWord, 0.84)}
                className="mt-3 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Say Word Again
              </button>
              {!state.voice && (
                <p className="text-xs text-[#6E587A] mt-2">
                  Voice is off — Grown-up cue: <strong>{targetWord}</strong>
                </p>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {wordOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    if (opt === targetWord) {
                      setLocked(true);
                      recordWordRead(targetWord);
                      celebrateRight();
                      window.setTimeout(() => advanceOrFinish(roundIdx + 1), 1100);
                    } else {
                      setWrongKey(opt);
                      encourageOops();
                      window.setTimeout(() => setWrongKey(null), 500);
                    }
                  }}
                  className={`py-5 px-4 rounded-2xl text-2xl font-bold border-2 transition-all cursor-pointer ${
                    wrongKey === opt
                      ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake'
                      : 'bg-[#FAF8F5] border-[#E5D7EC] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : activeId === 'castle-sentences' ? (
          /* 3. Castle Sentences */
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#2D1B36]">
                  Tap the words in order
                </h2>
                <p className="text-sm text-[#5E496A] mt-0.5">
                  Start with the word that begins with a capital letter!
                </p>
              </div>
              <button
                type="button"
                onClick={() => say(sentenceTarget.join(' '), 0.88)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Hear Sentence
              </button>
            </div>

            <div className="min-h-[80px] p-4 rounded-2xl border-2 border-dashed border-[#D3BCE0] bg-[#FAF8F5] flex flex-wrap gap-2 items-center">
              {builtIds.length === 0 ? (
                <span className="text-sm text-[#6E587A]">Your castle sentence appears here...</span>
              ) : (
                builtIds.map((id) => {
                  const tok = sentencePool.find((t) => t.id === id);
                  return (
                    <span
                      key={id}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#C92A76] text-lg font-bold text-[#2D1B36]"
                    >
                      {tok?.text}
                    </span>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {sentencePool.map((tok) => {
                const used = builtIds.includes(tok.id);
                return (
                  <button
                    key={tok.id}
                    type="button"
                    disabled={used || locked}
                    onClick={() => {
                      const needIdx = builtIds.length;
                      if (tok.text === sentenceTarget[needIdx]) {
                        const next = [...builtIds, tok.id];
                        setBuiltIds(next);
                        playTone(620 + needIdx * 45, 0.14, 'triangle', 0, 0.14, state.sfx);
                        if (next.length === sentenceTarget.length) {
                          setLocked(true);
                          say(sentenceTarget.join(' '), 0.92);
                          window.setTimeout(() => {
                            celebrateRight();
                            window.setTimeout(() => advanceOrFinish(roundIdx + 1), 1100);
                          }, 700);
                        }
                      } else {
                        setWrongKey(String(tok.id));
                        encourageOops();
                        window.setTimeout(() => setWrongKey(null), 450);
                      }
                    }}
                    className={`px-4 py-3 rounded-xl text-lg font-bold border-2 transition-all ${
                      used
                        ? 'opacity-25 border-[#EAE2EC] bg-[#FAF8F5]'
                        : wrongKey === String(tok.id)
                        ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake cursor-pointer'
                        : 'bg-white border-[#DDD0E5] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8] cursor-pointer'
                    }`}
                  >
                    {tok.text}
                  </button>
                );
              })}
            </div>

            {builtIds.length > 0 && !locked && (
              <button
                type="button"
                onClick={() => setBuiltIds((prev) => prev.slice(0, -1))}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E496A] hover:text-[#2D1B36] cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
                Undo last word
              </button>
            )}
          </div>
        ) : activeId === 'fairy-fill' ? (
          /* 4. Fairy Fill-In */
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-6 sm:p-8 text-center space-y-6">
            <div className="text-4xl" aria-hidden="true">
              🧚
            </div>
            <p className="text-sm font-semibold text-[#5E496A]">
              Pip the Fairy dropped a word! Which word completes the sentence?
            </p>
            <div className="font-display text-2xl sm:text-3xl font-bold text-[#2D1B36] leading-relaxed">
              {fillDisplay}
            </div>
            <button
              type="button"
              onClick={() => say(fillSpeak, 0.88)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Hear Sentence
            </button>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {wordOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    if (opt === targetWord) {
                      setLocked(true);
                      say(fillFull, 0.92);
                      celebrateRight();
                      window.setTimeout(() => advanceOrFinish(roundIdx + 1), 1300);
                    } else {
                      setWrongKey(opt);
                      encourageOops();
                      window.setTimeout(() => setWrongKey(null), 500);
                    }
                  }}
                  className={`py-4 px-4 rounded-2xl text-2xl font-bold border-2 transition-all cursor-pointer ${
                    wrongKey === opt
                      ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake'
                      : 'bg-[#FAF8F5] border-[#E5D7EC] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : activeId === 'story-scrolls' && storyList[roundIdx % Math.max(1, storyList.length)] ? (
          /* 5. Story Scrolls */
          (() => {
            const currentStory = storyList[roundIdx % storyList.length];
            return (
              <div className="bg-white rounded-3xl border border-[#EAE2EC] p-6 sm:p-8 space-y-6">
                <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#EAE2EC] text-lg sm:text-xl text-[#2D1B36] leading-relaxed">
                  {currentStory.text}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold text-[#2D1B36]">
                    {currentStory.question}
                  </h2>
                  <button
                    type="button"
                    onClick={() => say(`${currentStory.text} ${currentStory.question}`, 0.88)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                    Read Story
                  </button>
                </div>
                <div className="grid gap-3">
                  {storyOpts.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={locked}
                      onClick={() => {
                        if (opt === currentStory.answers[0]) {
                          setLocked(true);
                          celebrateRight();
                          window.setTimeout(() => advanceOrFinish(roundIdx + 1), 1100);
                        } else {
                          setWrongKey(opt);
                          encourageOops();
                          window.setTimeout(() => setWrongKey(null), 500);
                        }
                      }}
                      className={`p-4 rounded-2xl text-left text-lg font-bold border-2 transition-all cursor-pointer ${
                        wrongKey === opt
                          ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake'
                          : 'bg-[#FAF8F5] border-[#E5D7EC] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()
        ) : activeId === 'jewel-match' ? (
          /* 6. Jewel Match Memory */
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-6 sm:p-8 space-y-5">
            <div className="text-center">
              <h2 className="font-display text-2xl font-bold text-[#2D1B36]">
                Find the matching sight-word jewels!
              </h2>
              <p className="text-sm text-[#5E496A] mt-1">
                Tap two cards to flip them over and listen to each word.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {memCards.map((card, idx) => {
                const isFlipped = card.matched || memOpen.includes(idx);
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={isFlipped || locked}
                    onClick={() => {
                      say(card.word, 0.9);
                      const nextOpen = [...memOpen, idx];
                      setMemOpen(nextOpen);
                      if (nextOpen.length === 2) {
                        setLocked(true);
                        const [i1, i2] = nextOpen;
                        if (memCards[i1].word === memCards[i2].word) {
                          playChime(state.sfx);
                          addStars(1);
                          const updated = memCards.map((c, ci) =>
                            ci === i1 || ci === i2 ? { ...c, matched: true } : c
                          );
                          setMemCards(updated);
                          setMemOpen([]);
                          setLocked(false);
                          if (updated.every((c) => c.matched)) {
                            window.setTimeout(() => {
                              setFinished(true);
                              recordGameComplete('Jewel Match', 3);
                            }, 650);
                          }
                        } else {
                          window.setTimeout(() => {
                            setMemOpen([]);
                            setLocked(false);
                          }, 950);
                        }
                      }
                    }}
                    className={`min-h-[96px] rounded-2xl border-2 font-bold transition-all flex items-center justify-center p-3 ${
                      card.matched
                        ? 'bg-[#ECFDF5] border-[#0E9F8B] text-[#065F46] text-xl'
                        : isFlipped
                        ? 'bg-white border-[#C92A76] text-[#2D1B36] text-xl'
                        : 'bg-[#FAF8F5] border-[#E5D7EC] hover:border-[#C92A76] text-3xl cursor-pointer'
                    }`}
                  >
                    {isFlipped ? card.word : card.gem}
                  </button>
                );
              })}
            </div>
          </div>
        ) : mathProb ? (
          /* 7. Math Garden Interactive Games with Manipulatives */
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-6 sm:p-8 text-center space-y-6">
            {/* Visual Manipulatives for 1st/2nd Grade */}
            {mathProb.visualType === 'cups' && mathProb.visualA && mathProb.visualB && (
              <div className="flex flex-wrap items-center justify-center gap-4 text-3xl bg-[#FAF8F5] p-4 rounded-2xl border border-[#EAE2EC]">
                <span>{mathProb.visualEmoji?.repeat(mathProb.visualA)}</span>
                <span className="text-xl font-bold text-[#C92A76]">+</span>
                <span>{mathProb.visualEmoji?.repeat(mathProb.visualB)}</span>
              </div>
            )}

            {mathProb.visualType === 'sub' && mathProb.visualA && mathProb.visualB !== undefined && (
              <div className="flex flex-wrap items-center justify-center gap-1 text-3xl bg-[#FAF8F5] p-4 rounded-2xl border border-[#EAE2EC]">
                <span>{mathProb.visualEmoji?.repeat(mathProb.visualA - mathProb.visualB)}</span>
                <span className="opacity-25 line-through">{mathProb.visualEmoji?.repeat(mathProb.visualB)}</span>
              </div>
            )}

            {mathProb.visualType === 'count' && mathProb.visualA && (
              <div className="text-3xl sm:text-4xl leading-relaxed bg-[#FAF8F5] p-4 rounded-2xl border border-[#EAE2EC] tracking-widest">
                {mathProb.visualEmoji?.repeat(mathProb.visualA)}
              </div>
            )}

            {mathProb.visualType === 'tens' && mathProb.visualA !== undefined && (
              <div className="flex flex-wrap items-center justify-center gap-3 bg-[#FAF8F5] p-4 rounded-2xl border border-[#EAE2EC]">
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: mathProb.visualA }).map((_, idx) => (
                    <span
                      key={`t-${idx}`}
                      className="px-2.5 py-1.5 rounded-lg bg-[#FCE7F3] border border-[#F472B6] text-xs font-bold text-[#9D174D] tabular-nums"
                    >
                      10
                    </span>
                  ))}
                </div>
                {mathProb.visualB !== undefined && mathProb.visualB > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: mathProb.visualB }).map((_, idx) => (
                      <span
                        key={`o-${idx}`}
                        className="w-7 h-7 rounded-full bg-[#FEF3C7] border border-[#D9920B] inline-flex items-center justify-center text-xs font-bold text-[#92400E] tabular-nums"
                      >
                        1
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {mathProb.visualType === 'coins' && mathProb.visualA !== undefined && (
              <div className="flex flex-wrap items-center justify-center gap-2 bg-[#FAF8F5] p-4 rounded-2xl border border-[#EAE2EC]">
                {Array.from({ length: Math.floor(mathProb.visualA / 100) }).map((_, i) => (
                  <span
                    key={`d-${i}`}
                    className="w-10 h-10 rounded-full bg-[#E2E8F0] border-2 border-[#64748B] inline-flex items-center justify-center text-xs font-bold text-[#1E293B] tabular-nums"
                  >
                    10¢
                  </span>
                ))}
                {Array.from({ length: Math.floor((mathProb.visualA % 100) / 10) }).map((_, i) => (
                  <span
                    key={`n-${i}`}
                    className="w-11 h-11 rounded-full bg-[#F1F5F9] border-2 border-[#94A3B8] inline-flex items-center justify-center text-xs font-bold text-[#334155] tabular-nums"
                  >
                    5¢
                  </span>
                ))}
                {Array.from({ length: mathProb.visualA % 10 }).map((_, i) => (
                  <span
                    key={`p-${i}`}
                    className="w-9 h-9 rounded-full bg-[#FED7AA] border-2 border-[#C2410C] inline-flex items-center justify-center text-xs font-bold text-[#7C2D12] tabular-nums"
                  >
                    1¢
                  </span>
                ))}
              </div>
            )}

            <div
              className={
                mathProb.isWordProblem
                  ? 'text-xl sm:text-2xl font-bold text-[#2D1B36] leading-relaxed text-left bg-[#FAF8F5] p-5 rounded-2xl border border-[#EAE2EC]'
                  : 'font-display text-4xl sm:text-6xl font-bold text-[#2D1B36] tabular-nums'
              }
            >
              {mathProb.question}
            </div>

            {mathProb.hint && (
              <p className="text-sm text-[#5E496A]">{mathProb.hint}</p>
            )}

            <button
              type="button"
              onClick={() => say(mathProb.speak, 0.88)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Read Out Loud
            </button>

            <div
              className={`grid gap-3.5 ${
                mathProb.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              {mathProb.options.map((opt) => {
                const key = String(opt);
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      if (key === String(mathProb.answer)) {
                        setLocked(true);
                        celebrateRight();
                        window.setTimeout(() => advanceOrFinish(roundIdx + 1), 1150);
                      } else {
                        setWrongKey(key);
                        encourageOops();
                        window.setTimeout(() => setWrongKey(null), 500);
                      }
                    }}
                    className={`py-5 px-4 rounded-2xl text-2xl sm:text-3xl font-bold border-2 transition-all cursor-pointer tabular-nums ${
                      wrongKey === key
                        ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake'
                        : 'bg-[#FAF8F5] border-[#E5D7EC] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // Learning Hub Directory
  const gradeLabel =
    state.grade === 1 ? '1st Grade' : state.grade === 2 ? '2nd Grade' : '3rd Grade';

  return (
    <div className="space-y-8 pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C92A76]">
            {gradeLabel} Royal Curriculum <span aria-hidden="true">·</span> 14 Interactive Activities
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2D1B36] mt-1">
            Reading Tower & Math Garden
          </h1>
        </div>

        {/* Clean Interactive Segmented Filter */}
        <div className="flex items-center gap-1 p-1 bg-[#EFE8F3] rounded-xl">
          {(
            [
              { id: 'all', label: 'All Towers' },
              { id: 'reading', label: 'Reading Tower' },
              { id: 'math', label: 'Math Garden' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-[#2D1B36] shadow-xs'
                  : 'text-[#5E496A] hover:text-[#2D1B36]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reading Tower Section */}
      {(tab === 'all' || tab === 'reading') && (
        <section className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#EAE2EC] overflow-hidden grid md:grid-cols-4 items-stretch">
            <div className="md:col-span-1 relative min-h-[150px]">
              <img
                src={ASSETS.readingTowerArt}
                alt="Sunlit castle library tower with storybooks and ginger kitten"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-3 p-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2574C8]">
                <BookOpen className="w-4 h-4" />
                <span>Reading Tower</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#2D1B36] mt-1">
                {gradeLabel} Sight Words, Sentences & Stories
              </h2>
              <p className="text-sm text-[#5E496A] mt-1">
                Every completed game earns +3 bonus stars for your Pet Palace and racing garage.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {READING_GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => launchActivity(g.id)}
                className="text-left p-5 rounded-2xl bg-white border border-[#EAE2EC] hover:border-[#2574C8] transition-all flex items-center gap-4 cursor-pointer group"
              >
                <span className="w-14 h-14 rounded-2xl bg-[#EFF6FF] flex items-center justify-center text-3xl shrink-0 group-hover:scale-105 transition-transform">
                  {g.emoji}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#2D1B36] truncate">
                    {g.title}
                  </h3>
                  <p className="text-sm text-[#5E496A] truncate">{g.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Math Garden Section */}
      {(tab === 'all' || tab === 'math') && (
        <section className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#EAE2EC] overflow-hidden grid md:grid-cols-4 items-stretch">
            <div className="md:col-span-1 relative min-h-[150px]">
              <img
                src={ASSETS.mathGardenArt}
                alt="Royal conservatory garden with frosted cupcakes and a golden puppy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-3 p-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-bold text-[#D9920B]">
                <Calculator className="w-4 h-4" />
                <span>Math Garden</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#2D1B36] mt-1">
                {gradeLabel} Numbers, Place Value & Word Problems
              </h2>
              <p className="text-sm text-[#5E496A] mt-1">
                Interactive visual blocks, coins, and cupcakes make mental math feel like magic.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MATH_GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => launchActivity(g.id)}
                className="text-left p-5 rounded-2xl bg-white border border-[#EAE2EC] hover:border-[#D9920B] transition-all flex items-center gap-3.5 cursor-pointer group"
              >
                <span className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform">
                  {g.emoji}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-[#2D1B36] truncate">
                    {g.title}
                  </h3>
                  <p className="text-xs text-[#5E496A] truncate">{g.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
