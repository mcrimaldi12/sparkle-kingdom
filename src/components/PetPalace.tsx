import React, { useState } from 'react';
import { Check, Heart, Lock, Sparkles, Volume2 } from 'lucide-react';
import { PETS } from '../data/curriculum';
import { ADVENTURE_CHAPTERS } from '../data/adventures';
import { useKingdom } from '../context/KingdomContext';
import { playChime, playStarPing } from '../utils/audio';

export const PetPalace: React.FC = () => {
  const {
    state,
    unlockedPets,
    nextPet,
    companionPet,
    setCompanionPet,
    givePetTreat,
    say,
    triggerConfetti,
  } = useKingdom();

  const [bouncingPetId, setBouncingPetId] = useState<string | null>(null);

  const handlePetInteract = (petId: string, name: string, sound: string) => {
    setBouncingPetId(petId);
    playStarPing(state.sfx);
    say(`I'm ${name}! ${sound}`, 0.98);
    window.setTimeout(() => setBouncingPetId(null), 650);
  };

  const handleFeedTreat = (petId: string, name: string, treat: string) => {
    setBouncingPetId(petId);
    givePetTreat(petId);
    playChime(state.sfx);
    triggerConfetti();
    say(`Yum! ${name} loves ${treat}! Thank you, ${state.name}!`, 0.98);
    window.setTimeout(() => setBouncingPetId(null), 700);
  };

  const progressPct = nextPet
    ? Math.min(100, Math.round((state.stars / nextPet.cost) * 100))
    : 100;

  return (
    <div className="space-y-8 pb-14">
      {/* Palace Header & Next Pet Progress */}
      <section className="bg-white rounded-3xl border border-[#EAE2EC] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-bold text-[#C92A76]">
            {unlockedPets.length} of {PETS.length} Friends Unlocked <span aria-hidden="true">·</span>{' '}
            {state.stars} Total Stars
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2D1B36] mt-1">
            Royal Pet Palace & Relic Hall
          </h1>
          <p className="text-sm sm:text-base text-[#5E496A] mt-1.5 max-w-xl">
            Every star you win in racing, adventures, reading, or math brings a new magical pet home.
            Choose your favorite friend to ride beside you!
          </p>
        </div>

        <div className="bg-[#FAF8F5] border border-[#EAE2EC] rounded-2xl p-5 min-w-[270px] max-w-sm w-full">
          {nextPet ? (
            <>
              <div className="flex items-center justify-between text-xs font-bold text-[#5E496A]">
                <span>Next Royal Pet</span>
                <span className="text-[#D9920B] tabular-nums">
                  {state.stars} / {nextPet.cost} Stars
                </span>
              </div>
              <div className="flex items-center gap-3 mt-2.5">
                <span className="text-3xl opacity-55 grayscale" aria-hidden="true">
                  {nextPet.emoji}
                </span>
                <div>
                  <p className="font-display font-bold text-base text-[#2D1B36]">
                    {nextPet.name} the {nextPet.kind}
                  </p>
                  <p className="text-xs text-[#5E496A]">
                    {nextPet.cost - state.stars} more stars to unlock
                  </p>
                </div>
              </div>
              <div className="mt-3 h-2.5 bg-[#EFE8F3] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D9920B] rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-4xl" aria-hidden="true">
                👑
              </span>
              <div>
                <p className="font-display font-bold text-lg text-[#2D1B36]">
                  Complete Collection!
                </p>
                <p className="text-xs text-[#5E496A]">
                  Every single royal friend lives in your palace!
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quest Relics Showcase */}
      <section>
        <h2 className="font-display text-2xl font-bold text-[#2D1B36] mb-4">
          Adventure Quest Relics
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {ADVENTURE_CHAPTERS.map((ch) => {
            const earned = state.completedChapters.includes(ch.id);
            return (
              <div
                key={ch.id}
                className={`p-4 rounded-2xl border flex items-center gap-3.5 ${
                  earned
                    ? 'bg-white border-[#EAE2EC]'
                    : 'bg-[#FAF8F5] border-[#EAE2EC] opacity-60'
                }`}
              >
                <span
                  className={`text-3xl ${earned ? '' : 'grayscale opacity-50'}`}
                  aria-hidden="true"
                >
                  {ch.relicEmoji}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-[#2D1B36] truncate">
                    {earned ? ch.relicName : 'Undiscovered Relic'}
                  </p>
                  <p className="text-xs text-[#5E496A] truncate">{ch.realm}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 20 Collectible Pets Grid */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="font-display text-2xl font-bold text-[#2D1B36]">
            Your Animal Friends
          </h2>
          <p className="text-xs font-semibold text-[#5E496A]">
            Riding Companion: <strong className="text-[#C92A76]">{companionPet.name}</strong>
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PETS.map((pet) => {
            const unlocked = state.stars >= pet.cost;
            const isCompanion = companionPet.id === pet.id;
            const treats = state.petTreatsGiven[pet.id] || 0;

            return (
              <div
                key={pet.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                  !unlocked
                    ? 'bg-[#FAF8F5] border-[#EAE2EC] opacity-70'
                    : isCompanion
                    ? 'bg-white border-[#C92A76] ring-2 ring-[#C92A76]/15'
                    : 'bg-white border-[#EAE2EC]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => handlePetInteract(pet.id, pet.name, pet.sound)}
                      className={`text-5xl transition-transform ${
                        !unlocked
                          ? 'grayscale opacity-35 cursor-default'
                          : bouncingPetId === pet.id
                          ? 'scale-125 -rotate-6 cursor-pointer'
                          : 'hover:scale-110 cursor-pointer'
                      }`}
                      aria-label={unlocked ? `Say hello to ${pet.name}` : `Locked pet`}
                    >
                      {unlocked ? pet.emoji : '❔'}
                    </button>

                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6E587A] tabular-nums">
                        <Lock className="w-3.5 h-3.5" />
                        {pet.cost} ⭐
                      </span>
                    ) : isCompanion ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C92A76]">
                        <Check className="w-3.5 h-3.5" />
                        Riding
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePetInteract(pet.id, pet.name, pet.sound)}
                        aria-label={`Hear ${pet.name}`}
                        className="p-1.5 rounded-lg text-[#5E496A] hover:bg-[#FAF8F5] hover:text-[#C92A76] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#2D1B36] mt-3">
                    {unlocked ? pet.name : 'Mystery Friend'}
                  </h3>
                  <p className="text-xs font-semibold text-[#6E587A]">
                    {unlocked ? pet.kind : `Unlocks at ${pet.cost} Stars`}
                  </p>
                  {unlocked && (
                    <p className="text-xs text-[#5E496A] mt-2 leading-relaxed">{pet.trait}</p>
                  )}
                </div>

                {unlocked && (
                  <div className="mt-4 pt-3 border-t border-[#F3ECF6] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleFeedTreat(pet.id, pet.name, pet.favoriteTreat)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-[#C92A76] bg-[#FDF2F8] hover:bg-[#FCE7F3] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      Treat{treats > 0 ? ` (${treats})` : ''}
                    </button>

                    {!isCompanion && (
                      <button
                        type="button"
                        onClick={() => {
                          setCompanionPet(pet.id);
                          say(`${pet.name} is now your riding companion!`, 0.96);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-[#2D1B36] hover:text-[#C92A76] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#D9920B]" />
                        Ride With Me
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
