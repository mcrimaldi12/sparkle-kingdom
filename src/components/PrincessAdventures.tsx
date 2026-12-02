import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  RotateCcw,
  Sparkles,
  Trophy,
  Undo2,
  Volume2,
} from 'lucide-react';
import { AdventureChapter, AdventureChoice, AdventureStage } from '../types';
import { ADVENTURE_CHAPTERS } from '../data/adventures';
import { ASSETS } from '../data/assets';
import {
  SENTENCES,
  SIGHT_WORDS,
  STORIES,
  generateMathProblem,
  pickRandom,
  shuffleArray,
} from '../data/curriculum';
import { useKingdom } from '../context/KingdomContext';
import { playTone } from '../utils/audio';

interface BuiltChallenge {
  type: 'choices' | 'sentence';
  heading: string;
  subtext?: string;
  speak: string;
  answer: string;
  options: string[];
  sentenceTokens?: string[];
  shuffledTokens?: { text: string; id: number }[];
  storyPassage?: string;
}

export const PrincessAdventures: React.FC = () => {
  const {
    state,
    companionPet,
    celebrateRight,
    encourageOops,
    recordChapterComplete,
    say,
  } = useKingdom();

  const [activeChapter, setActiveChapter] = useState<AdventureChapter | null>(null);
  const [stageIdx, setStageIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<AdventureChoice | null>(null);
  const [challenge, setChallenge] = useState<BuiltChallenge | null>(null);
  const [stageSolved, setStageSolved] = useState(false);
  const [chapterFinished, setChapterFinished] = useState(false);
  const [wrongOption, setWrongOption] = useState<string | null>(null);
  const [builtSentenceIds, setBuiltSentenceIds] = useState<number[]>([]);

  const buildStageChallenge = useCallback(
    (stage: AdventureStage): BuiltChallenge => {
      const g = state.grade;

      if (stage.challengeKind === 'sight-hear') {
        const list = SIGHT_WORDS[g];
        const target = pickRandom(list);
        const others = shuffleArray(list.filter((w) => w !== target)).slice(0, 3);
        return {
          type: 'choices',
          heading: 'Listen and tap the glowing word',
          speak: `Listen closely! Tap the word: ${target}`,
          answer: target,
          options: shuffleArray([target, ...others]),
        };
      }

      if (stage.challengeKind === 'math-add') {
        const p = generateMathProblem('add', g);
        return {
          type: 'choices',
          heading: p.question,
          subtext: p.hint,
          speak: p.speak,
          answer: String(p.answer),
          options: p.options.map(String),
        };
      }

      if (stage.challengeKind === 'math-missing') {
        const p = generateMathProblem('missing', g);
        return {
          type: 'choices',
          heading: p.question,
          subtext: p.hint,
          speak: p.speak,
          answer: String(p.answer),
          options: p.options.map(String),
        };
      }

      if (stage.challengeKind === 'math-compare') {
        const p = generateMathProblem('compare', g);
        return {
          type: 'choices',
          heading: p.question,
          subtext: p.hint,
          speak: p.speak,
          answer: String(p.answer),
          options: p.options.map(String),
        };
      }

      if (stage.challengeKind === 'math-tens') {
        const p = generateMathProblem('place-value', g);
        return {
          type: 'choices',
          heading: p.question,
          subtext: p.hint,
          speak: p.speak,
          answer: String(p.answer),
          options: p.options.map(String),
        };
      }

      if (stage.challengeKind === 'fill-word') {
        const sentence = pickRandom(SENTENCES[g]);
        const tokens = sentence.split(' ');
        const candidates = tokens
          .map((t, idx) => ({ clean: t.replace(/[.,!?]/g, ''), idx, raw: t }))
          .filter((item) => item.clean.length >= 3);
        const chosen = pickRandom(candidates.length ? candidates : [{ clean: tokens[0], idx: 0, raw: tokens[0] }]);
        const punct = chosen.raw.slice(chosen.clean.length);
        const displaySentence = tokens
          .map((t, idx) => (idx === chosen.idx ? `______${punct}` : t))
          .join(' ');
        const distractors = shuffleArray(
          SIGHT_WORDS[g].filter((w) => w.toLowerCase() !== chosen.clean.toLowerCase())
        ).slice(0, 3);
        return {
          type: 'choices',
          heading: displaySentence,
          subtext: 'Pick the word that fits the blank!',
          speak: tokens.map((t, idx) => (idx === chosen.idx ? 'blank' : t)).join(' '),
          answer: chosen.clean,
          options: shuffleArray([chosen.clean, ...distractors]),
        };
      }

      if (stage.challengeKind === 'story-riddle') {
        const story = pickRandom(STORIES[g]);
        return {
          type: 'choices',
          storyPassage: story.text,
          heading: story.question,
          speak: `${story.text} ${story.question}`,
          answer: story.answers[0],
          options: shuffleArray(story.answers),
        };
      }

      // sentence-order
      const sent = pickRandom(SENTENCES[g]);
      const tokens = sent.split(' ');
      const shuffledTokens = shuffleArray(tokens.map((text, id) => ({ text, id })));
      return {
        type: 'sentence',
        heading: 'Tap the words in order to complete the magic sentence',
        subtext: 'Tip: Start with the word that has a capital letter!',
        speak: sent,
        answer: sent,
        options: [],
        sentenceTokens: tokens,
        shuffledTokens,
      };
    },
    [state.grade]
  );

  const startChapter = (chapter: AdventureChapter) => {
    setActiveChapter(chapter);
    setStageIdx(0);
    setPickedChoice(null);
    setStageSolved(false);
    setChapterFinished(false);
    setWrongOption(null);
    setBuiltSentenceIds([]);
    const first = buildStageChallenge(chapter.stages[0]);
    setChallenge(first);
    say(`${chapter.title}! ${chapter.stages[0].storyText}`, 0.94);
  };

  useEffect(() => {
    if (!activeChapter || chapterFinished) return;
    const stage = activeChapter.stages[stageIdx];
    if (stage && !stage.branchChoices && challenge?.type === 'choices' && stage.challengeKind === 'sight-hear') {
      const timer = window.setTimeout(() => say(challenge.speak, 0.9), 400);
      return () => window.clearTimeout(timer);
    }
  }, [activeChapter, chapterFinished, challenge, say, stageIdx]);

  const handlePickBranch = (choice: AdventureChoice) => {
    setPickedChoice(choice);
    say(choice.flavorOutcome, 0.95);
    if (challenge && activeChapter?.stages[stageIdx].challengeKind === 'sight-hear') {
      window.setTimeout(() => say(challenge.speak, 0.9), 2600);
    }
  };

  const handleChoiceAnswer = (opt: string) => {
    if (!challenge || stageSolved || !activeChapter) return;
    if (opt === challenge.answer) {
      setStageSolved(true);
      celebrateRight('Quest step cleared!', 1);
    } else {
      setWrongOption(opt);
      encourageOops();
      window.setTimeout(() => setWrongOption(null), 500);
    }
  };

  const handleSentenceWordTap = (tokenId: number, tokenText: string) => {
    if (!challenge?.sentenceTokens || stageSolved) return;
    const neededIndex = builtSentenceIds.length;
    if (tokenText === challenge.sentenceTokens[neededIndex]) {
      const nextIds = [...builtSentenceIds, tokenId];
      setBuiltSentenceIds(nextIds);
      playTone(620 + neededIndex * 45, 0.14, 'triangle', 0, 0.14, state.sfx);
      if (nextIds.length === challenge.sentenceTokens.length) {
        setStageSolved(true);
        celebrateRight('Magical sentence complete!', 2);
      }
    } else {
      setWrongOption(String(tokenId));
      encourageOops('Look for the next word in the sentence!');
      window.setTimeout(() => setWrongOption(null), 450);
    }
  };

  const advanceStage = () => {
    if (!activeChapter) return;
    if (stageIdx + 1 >= activeChapter.stages.length) {
      setChapterFinished(true);
      recordChapterComplete(activeChapter.id, 6);
      say(
        `Hooray, ${state.name}! You completed ${activeChapter.title} and earned the ${activeChapter.relicName} plus six bonus stars!`,
        0.95
      );
      return;
    }
    const nextIndex = stageIdx + 1;
    const nextStage = activeChapter.stages[nextIndex];
    setStageIdx(nextIndex);
    setPickedChoice(null);
    setStageSolved(false);
    setWrongOption(null);
    setBuiltSentenceIds([]);
    const nextChallenge = buildStageChallenge(nextStage);
    setChallenge(nextChallenge);
    say(nextStage.storyText, 0.94);
  };

  // Interactive Chapter Runner View
  if (activeChapter) {
    const stage = activeChapter.stages[stageIdx];
    const waitingForBranch = Boolean(stage.branchChoices && !pickedChoice);

    return (
      <div className="space-y-6 pb-14 max-w-4xl mx-auto">
        {/* Quest Top Strip */}
        <div className="bg-white rounded-2xl border border-[#EAE2EC] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveChapter(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#5E496A] hover:text-[#2D1B36] hover:bg-[#FAF8F5] rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Kingdom Map
            </button>
            <div className="h-6 w-px bg-[#EAE2EC]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-[#6E587A]">
                Chapter {activeChapter.number} · {activeChapter.realm}
              </p>
              <h1 className="font-display text-lg font-bold text-[#2D1B36]">
                {activeChapter.title}
              </h1>
            </div>
          </div>

          {/* 4-Stage Trail Indicator */}
          <div className="flex items-center gap-2">
            {activeChapter.stages.map((st, idx) => {
              const done = chapterFinished || idx < stageIdx || (idx === stageIdx && stageSolved);
              const current = !chapterFinished && idx === stageIdx;
              return (
                <div
                  key={st.id}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold tabular-nums transition-colors ${
                    done
                      ? 'bg-[#0E9F8B] text-white'
                      : current
                      ? 'bg-[#C92A76] text-white'
                      : 'bg-[#F3ECF6] text-[#6E587A]'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : idx + 1}
                </div>
              );
            })}
          </div>
        </div>

        {/* Chapter Completed Trophy View */}
        {chapterFinished ? (
          <div className="bg-white rounded-3xl border border-[#EAE2EC] p-8 sm:p-10 text-center space-y-5 animate-pop">
            <div className="w-24 h-24 rounded-3xl bg-[#FEF3C7] mx-auto flex items-center justify-center text-5xl">
              {activeChapter.relicEmoji}
            </div>
            <div>
              <p className="text-sm font-bold text-[#0E9F8B]">Adventure Chapter Complete!</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2D1B36] mt-1">
                {activeChapter.relicName} Unlocked!
              </h2>
              <p className="text-base text-[#5E496A] mt-3 max-w-lg mx-auto leading-relaxed">
                Brilliant adventuring, {state.name}! You and {companionPet.name} solved every puzzle
                in {activeChapter.realm} and earned <strong>+6 Royal Bonus Stars</strong>.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                Return to Kingdom Map
              </button>
              <button
                type="button"
                onClick={() => startChapter(activeChapter)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#2D1B36] bg-[#FAF8F5] hover:bg-[#F3ECF6] border border-[#EAE2EC] rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Replay Chapter
              </button>
            </div>
          </div>
        ) : (
          /* Active Story Stage */
          <div className="bg-white rounded-3xl border border-[#EAE2EC] overflow-hidden">
            {/* Storybook Scene Header */}
            <div
              className="p-6 sm:p-8 border-b border-[#F1EAF4]"
              style={{
                background: `linear-gradient(135deg, ${activeChapter.themeColor}14 0%, #FAF8F5 100%)`,
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#EAE2EC] flex items-center justify-center text-4xl shrink-0">
                    {stage.speakerEmoji}
                  </div>
                  <div>
                    <p className="text-xs font-bold" style={{ color: activeChapter.themeColor }}>
                      Scene {stageIdx + 1} of {activeChapter.stages.length} · {stage.location}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#2D1B36] mt-0.5">
                      {stage.speaker}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => say(`${stage.storyText} ${pickedChoice ? pickedChoice.flavorOutcome : ''}`, 0.92)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-[#2574C8] bg-white border border-[#DCE7F7] hover:bg-[#EFF6FF] rounded-xl cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Read Story Aloud
                </button>
              </div>

              <p className="text-lg sm:text-xl text-[#2D1B36] leading-relaxed mt-5">
                {stage.storyText}
              </p>

              {/* Branching Choice Outcome */}
              {pickedChoice && (
                <div className="mt-4 p-4 rounded-2xl bg-white border border-[#EAE2EC] flex items-center gap-3 animate-pop">
                  <span className="text-2xl" aria-hidden="true">
                    {pickedChoice.bonusEmoji}
                  </span>
                  <p className="text-sm sm:text-base font-semibold text-[#2D1B36]">
                    {pickedChoice.flavorOutcome}
                  </p>
                </div>
              )}
            </div>

            {/* Interactive Zone: Either Pick a Path OR Solve the Story Puzzle */}
            <div className="p-6 sm:p-8">
              {waitingForBranch && stage.branchChoices ? (
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-bold text-[#2D1B36]">
                    What would you like to do, {state.name}?
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {stage.branchChoices.map((choice) => (
                      <button
                        key={choice.label}
                        type="button"
                        onClick={() => handlePickBranch(choice)}
                        className="p-5 rounded-2xl border-2 border-[#E5D7EC] bg-[#FAF8F5] hover:border-[#C92A76] hover:bg-[#FDF2F8] text-left transition-all cursor-pointer flex items-center gap-3.5"
                      >
                        <span className="text-3xl" aria-hidden="true">
                          {choice.bonusEmoji}
                        </span>
                        <span className="font-bold text-base text-[#2D1B36]">{choice.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : stageSolved ? (
                <div className="text-center py-4 space-y-4 animate-pop">
                  <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0E9F8B]">
                    <Sparkles className="w-4 h-4" />
                    <span>Magic Unlocked!</span>
                  </div>
                  <p className="font-display text-2xl font-bold text-[#2D1B36] max-w-xl mx-auto">
                    {stage.successLine}
                  </p>
                  <button
                    type="button"
                    onClick={advanceStage}
                    className="inline-flex items-center gap-2 px-7 py-3.5 text-base font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl cursor-pointer"
                  >
                    {stageIdx + 1 >= activeChapter.stages.length
                      ? `Claim ${activeChapter.relicName}`
                      : 'Continue Adventure'}
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              ) : challenge ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#C92A76]">{stage.challengeIntro}</p>
                      {challenge.storyPassage && (
                        <p className="mt-3 p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE2EC] text-base sm:text-lg text-[#2D1B36] leading-relaxed">
                          {challenge.storyPassage}
                        </p>
                      )}
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#2D1B36] mt-2 tabular-nums">
                        {challenge.heading}
                      </h3>
                      {challenge.subtext && (
                        <p className="text-sm text-[#5E496A] mt-1">{challenge.subtext}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => say(challenge.speak, 0.9)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                      Hear Puzzle
                    </button>
                  </div>

                  {challenge.type === 'choices' ? (
                    <div className="grid sm:grid-cols-2 gap-3.5 pt-2">
                      {challenge.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleChoiceAnswer(opt)}
                          className={`p-5 rounded-2xl text-xl sm:text-2xl font-bold border-2 transition-all cursor-pointer tabular-nums ${
                            wrongOption === opt
                              ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake'
                              : 'bg-[#FAF8F5] border-[#E5D7EC] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    /* Sentence Builder inside Adventure */
                    <div className="space-y-4 pt-2">
                      <div className="min-h-[72px] p-4 rounded-2xl border-2 border-dashed border-[#D3BCE0] bg-[#FAF8F5] flex flex-wrap gap-2 items-center">
                        {builtSentenceIds.length === 0 ? (
                          <span className="text-sm text-[#6E587A]">
                            Tap words below in the right order...
                          </span>
                        ) : (
                          builtSentenceIds.map((id) => {
                            const tok = challenge.shuffledTokens?.find((t) => t.id === id);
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
                        {challenge.shuffledTokens?.map((tok) => {
                          const used = builtSentenceIds.includes(tok.id);
                          return (
                            <button
                              key={tok.id}
                              type="button"
                              disabled={used}
                              onClick={() => handleSentenceWordTap(tok.id, tok.text)}
                              className={`px-4 py-3 rounded-xl text-lg font-bold border-2 transition-all ${
                                used
                                  ? 'opacity-25 border-[#EAE2EC] bg-[#FAF8F5] cursor-default'
                                  : wrongOption === String(tok.id)
                                  ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake cursor-pointer'
                                  : 'bg-white border-[#DDD0E5] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8] cursor-pointer'
                              }`}
                            >
                              {tok.text}
                            </button>
                          );
                        })}
                      </div>

                      {builtSentenceIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setBuiltSentenceIds((prev) => prev.slice(0, -1))}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E496A] hover:text-[#2D1B36] cursor-pointer"
                        >
                          <Undo2 className="w-4 h-4" />
                          Undo last word
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Interactive Kingdom Adventure Map Overview
  return (
    <div className="space-y-8 pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E9F8B]">
            Interactive Storybook Quests <span aria-hidden="true">·</span> Grade {state.grade} Reading & Math
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2D1B36] mt-1">
            Princess Kingdom Adventures
          </h1>
          <p className="text-sm sm:text-base text-[#5E496A] mt-1.5 max-w-2xl">
            Tap any glowing pin on the royal map or choose a chapter below to begin a four-scene storybook quest and earn its Golden Relic!
          </p>
        </div>
        <p className="text-sm font-bold text-[#2D1B36] tabular-nums">
          {state.completedChapters.length} of {ADVENTURE_CHAPTERS.length} Relics Earned
        </p>
      </div>

      {/* Interactive Illustrated Map with Clickable Realm Pins */}
      <section className="relative rounded-3xl overflow-hidden border border-[#EAE2EC] bg-[#2D1B36] shadow-xs">
        <img
          src={ASSETS.princessAdventureMap}
          alt="Illustrated map of Sparkle Kingdom showing Whispering Woods, Rainbow Bridge, Sunbeam Bakery Village, and Starlight Library Tower"
          referrerPolicy="no-referrer"
          className="w-full aspect-16/9 object-cover block"
        />

        {ADVENTURE_CHAPTERS.map((chapter) => {
          const completed = state.completedChapters.includes(chapter.id);
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => startChapter(chapter)}
              style={{
                left: `${chapter.mapPin.x}%`,
                top: `${chapter.mapPin.y}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:scale-110"
              aria-label={`Start Chapter ${chapter.number}: ${chapter.title}`}
            >
              <span
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/95 hover:bg-white text-[#2D1B36] shadow-lg border-2 transition-transform group-hover:scale-105 whitespace-nowrap"
                style={{ borderColor: completed ? '#0E9F8B' : chapter.themeColor }}
              >
                <span className="text-lg" aria-hidden="true">
                  {chapter.relicEmoji}
                </span>
                <span className="text-xs sm:text-sm font-bold hidden sm:inline">
                  Ch. {chapter.number}
                </span>
                {completed && <Check className="w-4 h-4 text-[#0E9F8B]" />}
              </span>
            </button>
          );
        })}
      </section>

      {/* Chapter Cards Grid */}
      <section className="grid sm:grid-cols-2 gap-6">
        {ADVENTURE_CHAPTERS.map((chapter) => {
          const completed = state.completedChapters.includes(chapter.id);
          return (
            <article
              key={chapter.id}
              className="bg-white rounded-2xl border border-[#EAE2EC] p-6 flex flex-col justify-between hover:border-[#D4A7C4] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-bold"
                    style={{ color: chapter.themeColor }}
                  >
                    Chapter 0{chapter.number} · {chapter.realm}
                  </span>
                  {completed && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0E9F8B]">
                      <Trophy className="w-3.5 h-3.5" />
                      Relic Earned
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-3.5 mt-3">
                  <span
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                    style={{ backgroundColor: `${chapter.themeColor}18` }}
                    aria-hidden="true"
                  >
                    {chapter.relicEmoji}
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#2D1B36]">
                      {chapter.title}
                    </h2>
                    <p className="text-sm text-[#5E496A] mt-1 leading-relaxed">
                      {chapter.summary}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F3ECF6] flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#6E587A]">
                  Reward: {chapter.relicName} · +6 Stars
                </span>
                <button
                  type="button"
                  onClick={() => startChapter(chapter)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white rounded-xl transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: chapter.themeColor }}
                >
                  {completed ? 'Replay Quest' : 'Begin Quest'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
