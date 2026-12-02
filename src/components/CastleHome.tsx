import React from 'react';
import { ArrowRight, Flag, Compass, BookOpen, Calculator, Sparkles, Volume2 } from 'lucide-react';
import { AppSection, LearningActivityId } from '../types';
import { useKingdom } from '../context/KingdomContext';
import { ASSETS } from '../data/assets';
import { PETS } from '../data/curriculum';
import { ADVENTURE_CHAPTERS } from '../data/adventures';

interface CastleHomeProps {
  onNavigate: (section: AppSection) => void;
  onQuickLaunchLearning: (activity: LearningActivityId) => void;
}

export const CastleHome: React.FC<CastleHomeProps> = ({
  onNavigate,
  onQuickLaunchLearning,
}) => {
  const { state, unlockedPets, nextPet, companionPet, say } = useKingdom();
  const gradeLabel =
    state.grade === 1 ? '1st Grade' : state.grade === 2 ? '2nd Grade' : '3rd Grade';

  const nextPetProgress = nextPet
    ? Math.min(100, Math.round((state.stars / nextPet.cost) * 100))
    : 100;

  return (
    <div className="space-y-10 pb-14">
      {/* Hero Banner — Dominant Storybook Focal Anchor */}
      <section className="relative rounded-3xl overflow-hidden border border-[#EAE2EC] bg-[#2D1B36] min-h-[340px] sm:min-h-[410px] flex items-end">
        <img
          src={ASSETS.kingdomHeroCastle}
          alt="Sunlit Sparkle Kingdom fairy-tale castle surrounded by flower meadows and a waterfall bridge"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#211129]/90 via-[#211129]/45 to-[#211129]/10"
        />

        <div className="relative z-10 w-full p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#FDE68A] tracking-wide">
              {gradeLabel} Royal Edition <span aria-hidden="true">·</span> {state.stars} Stars Collected{' '}
              <span aria-hidden="true">·</span> {unlockedPets.length} of {PETS.length} Pets
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mt-2 leading-tight">
              Welcome back, {state.name}
            </h1>
            <p className="text-base sm:text-lg text-[#F5EDF8] mt-3 max-w-xl leading-relaxed">
              {companionPet.name} the {companionPet.kind} is ready to race across the flower tracks,
              unlock storybook adventures, and earn golden stars with you today.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-6">
              <button
                type="button"
                onClick={() => onNavigate('racing')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-base font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl shadow-md transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Flag className="w-5 h-5" />
                Play Princess Racing
              </button>
              <button
                type="button"
                onClick={() => onNavigate('adventures')}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-base font-bold text-white bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/25 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="w-5 h-5" />
                Start an Adventure
              </button>
            </div>
          </div>

          {/* Companion Greeting Card */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 sm:p-5 max-w-xs w-full border border-white/60 text-[#2D1B36] shrink-0">
            <div className="flex items-center gap-3.5">
              <span className="text-4xl animate-float" aria-hidden="true">
                {companionPet.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#6E587A]">Your Companion</p>
                <p className="font-display font-bold text-lg text-[#2D1B36] truncate">
                  {companionPet.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  say(
                    `Hi ${state.name}! I'm ${companionPet.name}! ${companionPet.sound} Let's pick a princess race or an adventure!`,
                    0.96
                  )
                }
                aria-label={`Hear ${companionPet.name} speak`}
                className="p-2.5 rounded-xl bg-[#FDF2F8] text-[#C92A76] hover:bg-[#FCE7F3] transition-colors cursor-pointer shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#5E496A] mt-2.5 leading-relaxed">
              {nextPet
                ? `${nextPet.cost - state.stars} more stars to welcome ${nextPet.name} the ${nextPet.kind}!`
                : 'Every single royal pet has joined your palace!'}
            </p>
            <div className="mt-2.5 h-2 w-full rounded-full bg-[#EFE8F3] overflow-hidden">
              <div
                className="h-full bg-[#D9920B] rounded-full transition-all duration-500"
                style={{ width: `${nextPetProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Play: Princess Racing & Princess Adventures */}
      <section aria-labelledby="flagship-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <div>
            <h2 id="flagship-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#2D1B36]">
              Royal Racing & Storybook Quests
            </h2>
            <p className="text-sm text-[#5E496A] mt-1">
              Action-packed princess games powered by {gradeLabel} reading and math magic.
            </p>
          </div>
          <p className="text-sm text-[#6E587A] tabular-nums">
            {state.racesWon} Grand Prix Wins <span aria-hidden="true">·</span> {state.completedChapters.length} of{' '}
            {ADVENTURE_CHAPTERS.length} Quest Relics
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          {/* Princess Racing Spotlight */}
          <article className="group bg-white rounded-2xl border border-[#EAE2EC] overflow-hidden flex flex-col hover:border-[#D9A7C4] transition-colors">
            <div className="relative aspect-16/9 overflow-hidden bg-[#F5EDF8]">
              <img
                src={ASSETS.princessRacerBanner}
                alt="Princess racing a winged unicorn chariot along a sun-dappled petal track"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="p-6 flex flex-col flex-1 justify-between">
              <div>
                <p className="text-xs font-semibold text-[#C92A76]">
                  2 Playable Arcade Modes <span aria-hidden="true">·</span> Unicorn Grand Prix & Sky Dash
                </p>
                <h3 className="font-display text-2xl font-bold text-[#2D1B36] mt-1.5">
                  Princess Racing Grand Prix
                </h3>
                <p className="text-sm text-[#5E496A] mt-2 leading-relaxed">
                  Choose your princess and winged unicorn, steer across flower meadows, dodge puddles,
                  and unlock rainbow turbo boosts with fast {gradeLabel} word and math gates.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F1EAF4] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6E587A]">
                  Arrow keys, tap lanes, or Jump button
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('racing')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C92A76] hover:text-[#AE2164] cursor-pointer whitespace-nowrap"
                >
                  Start Racing
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>

          {/* Princess Adventures Spotlight */}
          <article className="group bg-white rounded-2xl border border-[#EAE2EC] overflow-hidden flex flex-col hover:border-[#B6D5D0] transition-colors">
            <div className="relative aspect-16/9 overflow-hidden bg-[#EEF6F4]">
              <img
                src={ASSETS.princessAdventureMap}
                alt="Illustrated fairy-tale kingdom map with Whispering Woods, Rainbow Bridge, Bakery Village, and Library Tower"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="p-6 flex flex-col flex-1 justify-between">
              <div>
                <p className="text-xs font-semibold text-[#0E9F8B]">
                  4 Interactive Chapters <span aria-hidden="true">·</span> Branching Choices & Relics
                </p>
                <h3 className="font-display text-2xl font-bold text-[#2D1B36] mt-1.5">
                  Kingdom Storybook Adventures
                </h3>
                <p className="text-sm text-[#5E496A] mt-2 leading-relaxed">
                  Rescue Whiskers in Whispering Woods, repair the Crystal Rainbow Bridge, catch
                  floating cupcakes in Sunbeam Village, and unlock Sparkle the Dragon’s Library.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F1EAF4] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6E587A]">
                  {state.completedChapters.length} of {ADVENTURE_CHAPTERS.length} Relics Collected
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('adventures')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0E9F8B] hover:text-[#0B7F6F] cursor-pointer whitespace-nowrap"
                >
                  Open Kingdom Map
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Reading Tower & Math Garden */}
      <section aria-labelledby="academy-heading">
        <div className="mb-5">
          <h2 id="academy-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#2D1B36]">
            Royal Learning Towers
          </h2>
          <p className="text-sm text-[#5E496A] mt-1">
            Practice {gradeLabel} reading and math skills to earn bonus stars for your Pet Palace.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          {/* Reading Tower Card */}
          <div className="bg-white rounded-2xl border border-[#EAE2EC] overflow-hidden flex flex-col">
            <div className="grid sm:grid-cols-5 flex-1">
              <div className="sm:col-span-2 relative min-h-[180px]">
                <img
                  src={ASSETS.readingTowerArt}
                  alt="Cozy castle library tower with storybooks and a sleeping ginger kitten"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#2574C8]">
                    <BookOpen className="w-4 h-4" />
                    <span>Reading Tower</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#2D1B36] mt-1">
                    Words, Sentences & Stories
                  </h3>
                  <p className="text-sm text-[#5E496A] mt-1.5 leading-relaxed">
                    Six royal reading quests including Magic Words, Castle Sentences, Fairy Fill-In,
                    Story Scrolls, and Jewel Match.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => onQuickLaunchLearning('story-scrolls')}
                    className="px-3.5 py-2 text-xs font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
                  >
                    Story Scrolls
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickLaunchLearning('castle-sentences')}
                    className="px-3.5 py-2 text-xs font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
                  >
                    Castle Sentences
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('learning')}
                    className="px-3.5 py-2 text-xs font-bold text-[#2D1B36] hover:text-[#C92A76] transition-colors cursor-pointer"
                  >
                    All 6 Games →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Math Garden Card */}
          <div className="bg-white rounded-2xl border border-[#EAE2EC] overflow-hidden flex flex-col">
            <div className="grid sm:grid-cols-5 flex-1">
              <div className="sm:col-span-2 relative min-h-[180px]">
                <img
                  src={ASSETS.mathGardenArt}
                  alt="Enchanted botanical garden with cupcakes and a playful golden puppy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#D9920B]">
                    <Calculator className="w-4 h-4" />
                    <span>Math Garden</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#2D1B36] mt-1">
                    Numbers, Coins & Mystery Puzzles
                  </h3>
                  <p className="text-sm text-[#5E496A] mt-1.5 leading-relaxed">
                    Eight interactive challenges with cupcake visuals, place-value tens & ones,
                    royal coins, and mystery numbers.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => onQuickLaunchLearning('add')}
                    className="px-3.5 py-2 text-xs font-bold text-[#B45309] bg-[#FEF3C7] hover:bg-[#FDE68A] rounded-lg transition-colors cursor-pointer"
                  >
                    Cupcake Adding
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickLaunchLearning('missing')}
                    className="px-3.5 py-2 text-xs font-bold text-[#B45309] bg-[#FEF3C7] hover:bg-[#FDE68A] rounded-lg transition-colors cursor-pointer"
                  >
                    Mystery Number
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('learning')}
                    className="px-3.5 py-2 text-xs font-bold text-[#2D1B36] hover:text-[#C92A76] transition-colors cursor-pointer"
                  >
                    All 8 Games →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pet Palace Preview Ribbon */}
      <section className="bg-white rounded-2xl border border-[#EAE2EC] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2 text-3xl" aria-hidden="true">
            {unlockedPets.slice(0, 5).map((pet) => (
              <span
                key={pet.id}
                className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FAF8F5] border border-[#EAE2EC]"
              >
                {pet.emoji}
              </span>
            ))}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#2D1B36]">
              Royal Pet Palace
            </h2>
            <p className="text-sm text-[#5E496A]">
              {unlockedPets.length} of {PETS.length} animal friends unlocked. Feed them treats or choose who rides with you!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('pets')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-[#2D1B36] bg-[#FAF8F5] hover:bg-[#F3EAF7] border border-[#DFD3E5] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4 text-[#D9920B]" />
          Visit Pet Palace
        </button>
      </section>
    </div>
  );
};
