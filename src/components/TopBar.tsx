import React from 'react';
import { AppSection } from '../types';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenGrownUps: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'castle', label: 'Castle' },
  { id: 'racing', label: 'Racing' },
  { id: 'adventures', label: 'Adventures' },
  { id: 'learning', label: 'Learning' },
  { id: 'pets', label: 'Pet Palace' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onNavigate,
  onOpenGrownUps,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#EAE2EC]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('castle')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#2D1B36] hover:text-[#C92A76] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Sparkle Kingdom
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#5E496A]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#C92A76]'
                    : 'text-[#5E496A] hover:text-[#2D1B36]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-[#C92A76] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenGrownUps}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Grown-Ups
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden border-t border-[#EAE2EC] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#C92A76] border-b-2 border-[#C92A76]'
                  : 'text-[#5E496A]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
