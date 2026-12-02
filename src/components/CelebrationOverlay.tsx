import React, { useEffect, useState } from 'react';
import { useKingdom } from '../context/KingdomContext';

interface ConfettiPiece {
  id: number;
  left: number;
  delay: number;
  size: number;
  glyph: string;
}

const GLYPHS = ['⭐', '✨', '🌸', '👑', '🦋', '💎', '💖'];

export const CelebrationOverlay: React.FC = () => {
  const { toast, confettiBurst } = useKingdom();
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (confettiBurst === 0) return;
    const baseId = Date.now();
    const generated: ConfettiPiece[] = Array.from({ length: 22 }, (_, i) => ({
      id: baseId + i,
      left: Math.random() * 96 + 2,
      delay: Math.random() * 0.45,
      size: 18 + Math.floor(Math.random() * 16),
      glyph: GLYPHS[i % GLYPHS.length],
    }));
    setPieces(generated);
    const timer = window.setTimeout(() => setPieces([]), 2400);
    return () => window.clearTimeout(timer);
  }, [confettiBurst]);

  return (
    <>
      {pieces.length > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        >
          {pieces.map((p) => (
            <span
              key={p.id}
              className="absolute -top-8 animate-confetti"
              style={{
                left: `${p.left}vw`,
                animationDelay: `${p.delay}s`,
                fontSize: `${p.size}px`,
              }}
            >
              {p.glyph}
            </span>
          ))}
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm animate-pop pointer-events-none"
        >
          <div
            className={`flex items-center gap-3.5 px-5 py-3.5 rounded-2xl bg-white border shadow-lg ${
              toast.tone === 'unlock'
                ? 'border-[#D9920B]'
                : toast.tone === 'oops'
                ? 'border-[#E6B8CE]'
                : 'border-[#0E9F8B]'
            }`}
          >
            {toast.emoji && (
              <span className="text-3xl shrink-0" aria-hidden="true">
                {toast.emoji}
              </span>
            )}
            <div className="min-w-0">
              <p className="font-display font-bold text-base text-[#2D1B36] leading-snug">
                {toast.title}
              </p>
              {toast.subtitle && (
                <p className="text-sm text-[#5E496A] mt-0.5 leading-snug">
                  {toast.subtitle}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
