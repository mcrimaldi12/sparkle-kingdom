import React, { useState } from 'react';
import { AppSection, LearningActivityId } from './types';
import { KingdomProvider } from './context/KingdomContext';
import { TopBar } from './components/TopBar';
import { CastleHome } from './components/CastleHome';
import { PrincessRacing } from './components/PrincessRacing';
import { PrincessAdventures } from './components/PrincessAdventures';
import { LearningHub } from './components/LearningHub';
import { PetPalace } from './components/PetPalace';
import { GrownUpsModal } from './components/GrownUpsModal';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { stopSpeaking } from './utils/audio';

const SparkleKingdomApp: React.FC = () => {
  const [section, setSection] = useState<AppSection>('castle');
  const [quickLearningId, setQuickLearningId] = useState<LearningActivityId | null>(null);
  const [grownUpsOpen, setGrownUpsOpen] = useState(false);

  const handleNavigate = (next: AppSection) => {
    stopSpeaking();
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickLearning = (activity: LearningActivityId) => {
    stopSpeaking();
    setQuickLearningId(activity);
    setSection('learning');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#2D1B36]">
      <TopBar
        activeSection={section}
        onNavigate={handleNavigate}
        onOpenGrownUps={() => setGrownUpsOpen(true)}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {section === 'castle' && (
          <CastleHome
            onNavigate={handleNavigate}
            onQuickLaunchLearning={handleQuickLearning}
          />
        )}
        {section === 'racing' && <PrincessRacing />}
        {section === 'adventures' && <PrincessAdventures />}
        {section === 'learning' && (
          <LearningHub
            initialActivity={quickLearningId}
            onClearInitial={() => setQuickLearningId(null)}
          />
        )}
        {section === 'pets' && <PetPalace />}
      </main>

      <footer className="border-t border-[#EAE2EC] bg-[#FAF8F5] py-5">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E587A]">
          <p>Sparkle Kingdom · 1st & 2nd Grade Storybook Edition</p>
          <p>Private & offline-ready · Saved locally on this device</p>
        </div>
      </footer>

      <GrownUpsModal isOpen={grownUpsOpen} onClose={() => setGrownUpsOpen(false)} />
      <CelebrationOverlay />
    </div>
  );
};

export default function App() {
  return (
    <KingdomProvider>
      <SparkleKingdomApp />
    </KingdomProvider>
  );
}
