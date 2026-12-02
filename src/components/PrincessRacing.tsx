import React, { useState } from 'react';
import { Flag, Cloud, Lock, Check, Play } from 'lucide-react';
import { useKingdom } from '../context/KingdomContext';
import { PRINCESS_RACERS } from '../data/curriculum';
import { ASSETS } from '../data/assets';
import { UnicornGrandPrix } from './racing/UnicornGrandPrix';
import { SkyCloudDash } from './racing/SkyCloudDash';

export const PrincessRacing: React.FC = () => {
  const { state, companionPet, setSelectedRacer, say } = useKingdom();
  const [activeMode, setActiveMode] = useState<'garage' | 'grand-prix' | 'sky-dash'>('garage');

  const currentRacer =
    PRINCESS_RACERS.find((r) => r.id === state.selectedRacerId && state.stars >= r.unlockStars) ||
    PRINCESS_RACERS[0];

  if (activeMode === 'grand-prix') {
    return <UnicornGrandPrix racer={currentRacer} onExit={() => setActiveMode('garage')} />;
  }

  if (activeMode === 'sky-dash') {
    return <SkyCloudDash racer={currentRacer} onExit={() => setActiveMode('garage')} />;
  }

  const gradeLabel =
    state.grade === 1 ? '1st Grade' : state.grade === 2 ? '2nd Grade' : '3rd Grade';

  return (
    <div className="space-y-8 pb-14">
      {/* Racing Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#EAE2EC] min-h-[250px] flex items-end bg-[#2D1B36]">
        <img
          src={ASSETS.princessRacerBanner}
          alt="Princess racing a winged unicorn chariot along a sunlit flower track"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#211129]/88 via-[#211129]/45 to-transparent"
        />
        <div className="relative z-10 p-6 sm:p-8 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#FDE68A]">
              {gradeLabel} Turbo Challenges <span aria-hidden="true">·</span> {state.racesWon} Grand Prix Wins{' '}
              <span aria-hidden="true">·</span> Best Sky Score {state.bestSkyScore}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              Royal Princess Racing
            </h1>
            <p className="text-sm sm:text-base text-[#F5EDF8] mt-1.5 max-w-xl">
              Pick your princess and magical mount! {companionPet.name} the {companionPet.kind} rides right beside you.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                say(`Ready to race, ${state.name}? Let’s go!`, 1.0);
                setActiveMode('grand-prix');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              Start Grand Prix
            </button>
            <button
              type="button"
              onClick={() => {
                say(`Time to soar across the clouds, ${state.name}!`, 1.0);
                setActiveMode('sky-dash');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#2574C8] hover:bg-[#1E5FA6] rounded-xl cursor-pointer whitespace-nowrap"
            >
              <Cloud className="w-4 h-4" />
              Start Sky Dash
            </button>
          </div>
        </div>
      </section>

      {/* Step 1: Choose Your Princess & Mount */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-2xl font-bold text-[#2D1B36]">
            1. Choose Your Princess & Mount
          </h2>
          <p className="text-sm text-[#5E496A] mt-0.5">
            Every princess brings her own royal colors, mount wings, and turbo trail.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRINCESS_RACERS.map((r) => {
            const unlocked = state.stars >= r.unlockStars;
            const selected = currentRacer.id === r.id;
            const mountGlyph =
              r.mountType === 'unicorn'
                ? '🦄'
                : r.mountType === 'pegasus'
                ? '🪽'
                : r.mountType === 'dragon'
                ? '🐉'
                : '🐴';
            return (
              <button
                key={r.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  setSelectedRacer(r.id);
                  say(`${r.name} and ${r.mountName} are ready to race!`, 0.96);
                }}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  !unlocked
                    ? 'bg-[#FAF8F5] border-[#EAE2EC] opacity-65 cursor-not-allowed'
                    : selected
                    ? 'bg-white border-[#C92A76] ring-2 ring-[#C92A76]/20 cursor-pointer'
                    : 'bg-white border-[#EAE2EC] hover:border-[#D4A7C4] cursor-pointer'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                      style={{ backgroundColor: `${r.dressColor}18` }}
                      aria-hidden="true"
                    >
                      {mountGlyph}
                    </span>
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6E587A]">
                        <Lock className="w-3.5 h-3.5" />
                        {r.unlockStars} Stars
                      </span>
                    ) : selected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C92A76]">
                        <Check className="w-4 h-4" />
                        Selected
                      </span>
                    ) : null}
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#2D1B36] mt-3">
                    {r.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#C92A76]">{r.mountName}</p>
                  <p className="text-xs text-[#5E496A] mt-2 leading-relaxed">{r.tagline}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F3ECF6] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#5E496A]">
                    <span>Speed</span>
                    <span className="font-bold text-[#2D1B36] tabular-nums">{'★'.repeat(r.speedRating)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#5E496A]">
                    <span>Turbo</span>
                    <span className="font-bold text-[#D9920B] tabular-nums">{'★'.repeat(r.boostRating)}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Pick a Race Course */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-2xl font-bold text-[#2D1B36]">
            2. Pick Your Race Course
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#EAE2EC] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#C92A76]">
                <Flag className="w-4 h-4" />
                <span>3-Lane Arcade Track · Race 2 Rivals</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#2D1B36] mt-2">
                Unicorn Starlight Grand Prix
              </h3>
              <p className="text-sm text-[#5E496A] mt-2 leading-relaxed">
                Steer between three sunlit petal lanes, hit rainbow boost pads, splash around puddles,
                and solve 3 {gradeLabel} Turbo Gates to zoom past Princess Pip and Lady Violet!
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setActiveMode('grand-prix')}
                className="w-full py-3.5 px-5 text-base font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl transition-colors cursor-pointer"
              >
                Race the Grand Prix
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#EAE2EC] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#2574C8]">
                <Cloud className="w-4 h-4" />
                <span>Side-Scrolling Jump & Flutter · Rainbow Bridges</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#2D1B36] mt-2">
                Sky-Cloud Pegasus Dash
              </h3>
              <p className="text-sm text-[#5E496A] mt-2 leading-relaxed">
                Gallop across floating clouds, double-jump over blooming rose hedges to catch arcs of
                golden stars, and summon 3 shimmering Rainbow Bridges with {gradeLabel} puzzles!
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setActiveMode('sky-dash')}
                className="w-full py-3.5 px-5 text-base font-bold text-white bg-[#2574C8] hover:bg-[#1E5FA6] rounded-xl transition-colors cursor-pointer"
              >
                Fly the Sky Dash
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
