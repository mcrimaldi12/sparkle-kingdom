import React, { useState } from 'react';
import { X, Volume2, VolumeX, Music, RotateCcw, Check } from 'lucide-react';
import { useKingdom } from '../context/KingdomContext';
import { GradeLevel } from '../types';
import { PETS } from '../data/curriculum';
import { ADVENTURE_CHAPTERS } from '../data/adventures';

interface GrownUpsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GrownUpsModal: React.FC<GrownUpsModalProps> = ({ isOpen, onClose }) => {
  const {
    state,
    unlockedPets,
    setGrade,
    setVoice,
    setSfx,
    setName,
    resetProgress,
  } = useKingdom();

  const [draftName, setDraftName] = useState(state.name);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const topWords = Object.entries(state.words)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const completedGamesTotal = Object.values(state.done).reduce((acc, n) => acc + n, 0);

  const handleSaveAndClose = () => {
    setName(draftName);
    setConfirmReset(false);
    onClose();
  };

  const handleResetConfirm = () => {
    resetProgress();
    setConfirmReset(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2D1B36]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grownups-title"
    >
      <div className="bg-white border border-[#EAE2EC] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl animate-pop">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EAE2EC]">
          <div>
            <h2 id="grownups-title" className="font-display text-2xl font-bold text-[#2D1B36]">
              Grown-Ups Control Center
            </h2>
            <p className="text-sm text-[#5E496A] mt-1">
              Adjust grade curriculum, voice narration, and review learning progress. Everything stays privately on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveAndClose}
            aria-label="Close settings"
            className="p-2 rounded-lg text-[#5E496A] hover:bg-[#F5F1FA] hover:text-[#2D1B36] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 py-6">
          {/* Grade Selector */}
          <div>
            <label className="block text-sm font-bold text-[#2D1B36] mb-2">
              Curriculum Level
            </label>
            <p className="text-xs text-[#5E496A] mb-3">
              Updates all Princess Racing turbo gates, Adventure quests, Reading Tower words, and Math Garden problems.
            </p>
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#F5F1FA] rounded-xl">
              {([1, 2, 3] as GradeLevel[]).map((g) => {
                const active = state.grade === g;
                const desc =
                  g === 1
                    ? 'Sums to 20 · Sight words'
                    : g === 2
                    ? '2-Digit · Coins · Stories'
                    : 'Multiply · Long stories';
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrade(g)}
                    className={`px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#2D1B36] shadow-xs ring-1 ring-[#C92A76]'
                        : 'text-[#5E496A] hover:text-[#2D1B36]'
                    }`}
                  >
                    <span className="block text-sm font-bold">
                      {g === 1 ? '1st Grade' : g === 2 ? '2nd Grade' : '3rd Grade'}
                    </span>
                    <span className="block text-[11px] text-[#6E587A] mt-0.5 leading-tight">
                      {desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Child Name */}
          <div>
            <label htmlFor="princess-name" className="block text-sm font-bold text-[#2D1B36] mb-2">
              Name on the Crown
            </label>
            <input
              id="princess-name"
              type="text"
              maxLength={18}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Princess"
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8CCE0] bg-[#FAF8F5] text-[#2D1B36] text-base font-semibold focus:bg-white transition-colors"
            />
          </div>

          {/* Audio Controls */}
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setVoice(!state.voice)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                state.voice
                  ? 'border-[#C92A76] bg-[#FDF2F8] text-[#2D1B36]'
                  : 'border-[#EAE2EC] bg-[#FAF8F5] text-[#5E496A]'
              }`}
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold">
                {state.voice ? <Volume2 className="w-4 h-4 text-[#C92A76]" /> : <VolumeX className="w-4 h-4" />}
                Read Out Loud
              </span>
              <span className="text-xs font-bold">{state.voice ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSfx(!state.sfx)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                state.sfx
                  ? 'border-[#0E9F8B] bg-[#ECFDF5] text-[#2D1B36]'
                  : 'border-[#EAE2EC] bg-[#FAF8F5] text-[#5E496A]'
              }`}
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold">
                <Music className="w-4 h-4 text-[#0E9F8B]" />
                Sound Effects
              </span>
              <span className="text-xs font-bold">{state.sfx ? 'On' : 'Off'}</span>
            </button>
          </div>

          {/* Progress Snapshot */}
          <div className="pt-4 border-t border-[#EAE2EC]">
            <h3 className="text-sm font-bold text-[#2D1B36] mb-3">Learning & Play Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE2EC]">
                <div className="text-xl font-bold text-[#D9920B] tabular-nums">{state.stars}</div>
                <div className="text-xs text-[#5E496A] mt-0.5">Total Stars</div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE2EC]">
                <div className="text-xl font-bold text-[#C92A76] tabular-nums">
                  {state.racesWon}/{state.racesPlayed}
                </div>
                <div className="text-xs text-[#5E496A] mt-0.5">Races Won</div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE2EC]">
                <div className="text-xl font-bold text-[#0E9F8B] tabular-nums">
                  {state.completedChapters.length}/{ADVENTURE_CHAPTERS.length}
                </div>
                <div className="text-xs text-[#5E496A] mt-0.5">Adventures</div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE2EC]">
                <div className="text-xl font-bold text-[#2574C8] tabular-nums">
                  {unlockedPets.length}/{PETS.length}
                </div>
                <div className="text-xs text-[#5E496A] mt-0.5">Royal Pets</div>
              </div>
            </div>

            <div className="mt-4 text-xs text-[#5E496A] space-y-1.5">
              <p>
                <span className="font-semibold text-[#2D1B36]">Reading & Math Rounds Finished:</span>{' '}
                <span className="tabular-nums">{completedGamesTotal}</span>
              </p>
              <p>
                <span className="font-semibold text-[#2D1B36]">Most Practiced Sight Words:</span>{' '}
                {topWords.length > 0
                  ? topWords.map(([w, c]) => `${w} (${c})`).join(' · ')
                  : 'None recorded yet'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#EAE2EC]">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#5E496A] hover:text-[#B91C1C] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#B91C1C]">Clear stars & trophies?</span>
              <button
                type="button"
                onClick={handleResetConfirm}
                className="px-3 py-1.5 text-xs font-bold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg cursor-pointer"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-semibold text-[#5E496A] hover:text-[#2D1B36] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleSaveAndClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Save & Done
          </button>
        </div>
      </div>
    </div>
  );
};
