import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles, Trophy, Volume2, ArrowUp } from 'lucide-react';
import { PrincessRacer } from '../../types';
import { useKingdom } from '../../context/KingdomContext';
import {
  SIGHT_WORDS,
  generateMathProblem,
  pickRandom,
  shuffleArray,
} from '../../data/curriculum';
import {
  playGentleOops,
  playJumpSfx,
  playStarPing,
  playTurboBoost,
} from '../../utils/audio';
import {
  SparkleParticle,
  drawPrincessRacer,
  drawStorybookBackground,
} from './drawSprites';

interface SkyCloudDashProps {
  racer: PrincessRacer;
  onExit: () => void;
}

interface SkyStar {
  id: number;
  x: number;
  y: number;
  collected?: boolean;
}

interface SkyHedge {
  id: number;
  x: number;
  hit?: boolean;
}

interface SkyChallenge {
  prompt: string;
  speak: string;
  answer: string;
  options: string[];
}

const CANVAS_W = 960;
const CANVAS_H = 440;
const GROUND_Y = 360;
const TOTAL_DISTANCE = 4800;
const BRIDGE_DISTANCES = [1350, 2750, 4050];

function buildSkyEntities(): { stars: SkyStar[]; hedges: SkyHedge[] } {
  const stars: SkyStar[] = [];
  const hedges: SkyHedge[] = [];
  let id = 1;
  for (let x = 440; x < TOTAL_DISTANCE - 260; x += 240) {
    if (BRIDGE_DISTANCES.some((b) => Math.abs(b - x) < 190)) continue;
    // Arc of 3 stars to encourage jumping
    const highArc = id % 2 === 0;
    stars.push({ id: id++, x, y: highArc ? 230 : 300 });
    stars.push({ id: id++, x: x + 48, y: highArc ? 195 : 270 });
    stars.push({ id: id++, x: x + 96, y: highArc ? 230 : 300 });
    if (highArc) {
      hedges.push({ id: id++, x: x + 48 });
    }
  }
  return { stars, hedges };
}

export const SkyCloudDash: React.FC<SkyCloudDashProps> = ({ racer, onExit }) => {
  const { state, companionPet, recordSkyScore, say } = useKingdom();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<'PLAYING' | 'BRIDGE' | 'FINISHED'>('PLAYING');
  const [bridgeChallenge, setBridgeChallenge] = useState<SkyChallenge | null>(null);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [hud, setHud] = useState({ progress: 0, stars: 0, score: 0 });

  const simRef = useRef({
    distance: 0,
    y: GROUND_Y,
    vy: 0,
    jumpsLeft: 2,
    speed: 315,
    rainbowTimer: 0,
    stars: 0,
    score: 0,
    nextBridgeIdx: 0,
    entities: buildSkyEntities(),
    particles: [] as SparkleParticle[],
    time: 0,
    phase: 'PLAYING' as 'PLAYING' | 'BRIDGE' | 'FINISHED',
  });

  const makeBridgeChallenge = useCallback(
    (idx: number): SkyChallenge => {
      if (idx % 2 === 0) {
        const p = generateMathProblem(state.grade === 1 ? 'sub' : 'missing', state.grade);
        return {
          prompt: p.question,
          speak: `Build the rainbow sky bridge! ${p.speak}`,
          answer: String(p.answer),
          options: p.options.map(String),
        };
      }
      const list = SIGHT_WORDS[state.grade];
      const target = pickRandom(list);
      const others = shuffleArray(list.filter((w) => w !== target)).slice(0, 3);
      return {
        prompt: 'Tap the spoken word to summon the Rainbow Bridge!',
        speak: `Tap the word: ${target}`,
        answer: target,
        options: shuffleArray([target, ...others]),
      };
    },
    [state.grade]
  );

  const resetSky = useCallback(() => {
    simRef.current = {
      distance: 0,
      y: GROUND_Y,
      vy: 0,
      jumpsLeft: 2,
      speed: 315,
      rainbowTimer: 0,
      stars: 0,
      score: 0,
      nextBridgeIdx: 0,
      entities: buildSkyEntities(),
      particles: [],
      time: 0,
      phase: 'PLAYING',
    };
    setBridgeChallenge(null);
    setWrongChoice(null);
    setHud({ progress: 0, stars: 0, score: 0 });
    setPhase('PLAYING');
  }, []);

  const triggerJump = useCallback(() => {
    const sim = simRef.current;
    if (sim.phase !== 'PLAYING') return;
    if (sim.jumpsLeft > 0) {
      sim.vy = sim.jumpsLeft === 2 ? -570 : -490;
      sim.jumpsLeft -= 1;
      playJumpSfx(state.sfx);
      for (let i = 0; i < 8; i++) {
        sim.particles.push({
          x: 205 + (Math.random() - 0.5) * 28,
          y: sim.y + 12,
          vx: -80 + (Math.random() - 0.5) * 90,
          vy: 40 + Math.random() * 60,
          life: 0,
          maxLife: 0.4,
          color: i % 2 === 0 ? '#FFFFFF' : '#F472B6',
          size: 5,
        });
      }
    }
  }, [state.sfx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerJump]);

  const answerBridge = (choice: string) => {
    if (!bridgeChallenge) return;
    if (choice === bridgeChallenge.answer) {
      playTurboBoost(state.sfx);
      simRef.current.rainbowTimer = 2.6;
      simRef.current.score += 150;
      simRef.current.stars += 2;
      simRef.current.nextBridgeIdx += 1;
      simRef.current.phase = 'PLAYING';
      setBridgeChallenge(null);
      setWrongChoice(null);
      setPhase('PLAYING');
      say('Rainbow bridge unlocked! Soar across!', 1.0);
    } else {
      playGentleOops(state.sfx);
      setWrongChoice(choice);
      window.setTimeout(() => setWrongChoice(null), 500);
    }
  };

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let hudTick = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const sim = simRef.current;
      sim.time += dt;

      if (sim.phase === 'PLAYING') {
        if (sim.rainbowTimer > 0) sim.rainbowTimer = Math.max(0, sim.rainbowTimer - dt);
        const targetSpd = sim.rainbowTimer > 0 ? 450 : 320;
        sim.speed += (targetSpd - sim.speed) * Math.min(1, dt * 6);
        sim.distance += sim.speed * dt;
        sim.score += Math.round(dt * 25);

        // Physics
        sim.vy += 1400 * dt;
        sim.y += sim.vy * dt;
        if (sim.y >= GROUND_Y) {
          sim.y = GROUND_Y;
          sim.vy = 0;
          sim.jumpsLeft = 2;
        }

        const playerWorldX = sim.distance;

        // Stars
        for (const s of sim.entities.stars) {
          if (s.collected) continue;
          if (Math.abs(s.x - playerWorldX) < 42 && Math.abs(s.y - (sim.y - 16)) < 46) {
            s.collected = true;
            sim.stars += 1;
            sim.score += 25;
            playStarPing(state.sfx);
            for (let i = 0; i < 8; i++) {
              sim.particles.push({
                x: 215,
                y: sim.y - 20,
                vx: (Math.random() - 0.5) * 180,
                vy: (Math.random() - 0.5) * 180,
                life: 0,
                maxLife: 0.45,
                color: '#FBBF24',
                size: 5,
              });
            }
          }
        }

        // Hedges (gentle hop-bounce if touched)
        for (const h of sim.entities.hedges) {
          if (h.hit) continue;
          if (Math.abs(h.x - playerWorldX) < 34 && sim.y > GROUND_Y - 38) {
            h.hit = true;
            if (sim.rainbowTimer <= 0) {
              sim.vy = -340;
              playGentleOops(state.sfx);
            }
          }
        }

        // Bridge checkpoints
        if (
          sim.nextBridgeIdx < BRIDGE_DISTANCES.length &&
          sim.distance >= BRIDGE_DISTANCES[sim.nextBridgeIdx]
        ) {
          sim.phase = 'BRIDGE';
          const q = makeBridgeChallenge(sim.nextBridgeIdx);
          setBridgeChallenge(q);
          setPhase('BRIDGE');
          say(q.speak, 0.94);
        }

        // Castle Finish
        if (sim.distance >= TOTAL_DISTANCE) {
          sim.phase = 'FINISHED';
          const earnedStars = Math.min(10, 4 + Math.floor(sim.stars / 4));
          setHud({
            progress: 100,
            stars: sim.stars,
            score: sim.score,
          });
          setPhase('FINISHED');
          recordSkyScore(sim.score, earnedStars);
          say(`Amazing flight, ${state.name}! You soared to the Cloud Castle and earned ${earnedStars} stars!`, 0.96);
        }
      }

      sim.particles = sim.particles.filter((p) => {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        return p.life < p.maxLife;
      });

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawStorybookBackground(ctx, CANVAS_W, CANVAS_H, sim.distance, true);

          // Continuous fluffy cloud sky-road
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, GROUND_Y + 22, CANVAS_W, CANVAS_H - GROUND_Y);
          for (let i = 0; i < 18; i++) {
            const cx = ((i * 75 - sim.distance * 0.9) % (CANVAS_W + 90) + (CANVAS_W + 90)) % (CANVAS_W + 90) - 45;
            ctx.beginPath();
            ctx.arc(cx, GROUND_Y + 26, 36, 0, Math.PI * 2);
            ctx.fill();
          }

          // Rainbow bridge arch when summoned
          const playerScreenX = 215;
          BRIDGE_DISTANCES.forEach((bd, idx) => {
            const bx = playerScreenX + (bd - sim.distance);
            if (bx > -260 && bx < CANVAS_W + 120) {
              const unlocked = idx < sim.nextBridgeIdx;
              const colors = ['#F472B6', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA'];
              colors.forEach((c, ci) => {
                ctx.strokeStyle = unlocked ? c : 'rgba(201,42,118,0.28)';
                ctx.lineWidth = 7;
                ctx.beginPath();
                ctx.arc(bx + 110, GROUND_Y + 35, 130 - ci * 7, Math.PI, 0);
                ctx.stroke();
              });
            }
          });

          // Stars
          for (const s of sim.entities.stars) {
            if (s.collected) continue;
            const sx = playerScreenX + (s.x - sim.distance);
            if (sx < -40 || sx > CANVAS_W + 40) continue;
            ctx.save();
            ctx.translate(sx, s.y);
            ctx.fillStyle = '#FBBF24';
            ctx.strokeStyle = '#B45309';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let p = 0; p < 5; p++) {
              const a1 = (p * 4 * Math.PI) / 5 - Math.PI / 2;
              const a2 = a1 + (2 * Math.PI) / 10;
              ctx.lineTo(Math.cos(a1) * 14, Math.sin(a1) * 14);
              ctx.lineTo(Math.cos(a2) * 6, Math.sin(a2) * 6);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Rose flower hedges to jump over
          for (const h of sim.entities.hedges) {
            const hx = playerScreenX + (h.x - sim.distance);
            if (hx < -50 || hx > CANVAS_W + 50) continue;
            ctx.save();
            ctx.fillStyle = '#16A34A';
            ctx.beginPath();
            ctx.arc(hx, GROUND_Y + 12, 22, Math.PI, 0);
            ctx.arc(hx - 14, GROUND_Y + 16, 15, Math.PI, 0);
            ctx.arc(hx + 14, GROUND_Y + 16, 15, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#F472B6';
            ctx.beginPath();
            ctx.arc(hx - 6, GROUND_Y + 2, 5, 0, Math.PI * 2);
            ctx.arc(hx + 8, GROUND_Y + 5, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Floating Finish Gate
          const finX = playerScreenX + (TOTAL_DISTANCE - sim.distance);
          if (finX > -100 && finX < CANVAS_W + 140) {
            ctx.fillStyle = '#D9920B';
            ctx.beginPath();
            ctx.roundRect(finX - 24, 190, 96, 36, 12);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('CLOUD GATE', finX + 24, 213);
          }

          // Princess & Mount
          drawPrincessRacer(ctx, playerScreenX, sim.y - 16, racer, sim.time, {
            scale: 1.05,
            isTurbo: sim.rainbowTimer > 0,
            companionEmoji: companionPet.emoji,
            isJumping: sim.y < GROUND_Y - 4,
          });

          // Particles
          for (const p of sim.particles) {
            const alpha = 1 - p.life / p.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      hudTick += dt;
      if (hudTick >= 0.1 && sim.phase !== 'FINISHED') {
        hudTick = 0;
        setHud({
          progress: Math.min(100, Math.round((sim.distance / TOTAL_DISTANCE) * 100)),
          stars: sim.stars,
          score: sim.score,
        });
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [companionPet.emoji, makeBridgeChallenge, racer, recordSkyScore, say, state.name, state.sfx]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#EAE2EC] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#5E496A] hover:text-[#2D1B36] hover:bg-[#FAF8F5] rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Garage
          </button>
          <div className="h-6 w-px bg-[#EAE2EC]" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-[#2574C8]">Sky-Cloud Pegasus Dash</p>
            <p className="font-display font-bold text-base text-[#2D1B36]">
              {racer.name} & {racer.mountName}
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-[200px] max-w-md">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5E496A] mb-1.5 tabular-nums">
            <span>Sky Flight</span>
            <span>{hud.progress}% to Cloud Gate</span>
          </div>
          <div className="h-3 bg-[#EFF6FF] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2574C8] to-[#C92A76] rounded-full transition-all duration-150"
              style={{ width: `${hud.progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-5 text-sm font-bold tabular-nums">
          <span className="text-[#D9920B]">⭐ {hud.stars}</span>
          <span className="text-[#2D1B36]">Score {hud.score}</span>
        </div>
      </div>

      <div className="relative rounded-3xl overflow-hidden border border-[#EAE2EC] bg-[#FAF8F5]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={triggerJump}
          className="w-full h-auto block cursor-pointer touch-none"
        />

        {phase === 'BRIDGE' && bridgeChallenge && (
          <div className="absolute inset-0 bg-[#2D1B36]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-[#EAE2EC] max-w-lg w-full p-6 text-center shadow-2xl animate-pop">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#2574C8]">
                <Sparkles className="w-4 h-4" />
                <span>Summon the Rainbow Sky Bridge · +2 Stars</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#2D1B36] mt-2 tabular-nums">
                {bridgeChallenge.prompt}
              </h3>
              <button
                type="button"
                onClick={() => say(bridgeChallenge.speak, 0.9)}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Hear Clue
              </button>
              <div className="grid grid-cols-2 gap-3 mt-5">
                {bridgeChallenge.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => answerBridge(opt)}
                    className={`py-4 px-3 rounded-2xl text-xl sm:text-2xl font-bold border-2 transition-all cursor-pointer tabular-nums ${
                      wrongChoice === opt
                        ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake'
                        : 'bg-[#FAF8F5] border-[#DCE7F7] text-[#2D1B36] hover:border-[#2574C8] hover:bg-[#EFF6FF]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {phase === 'FINISHED' && (
          <div className="absolute inset-0 bg-[#2D1B36]/55 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-[#EAE2EC] max-w-md w-full p-7 text-center shadow-2xl animate-pop">
              <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] text-[#2574C8] mx-auto flex items-center justify-center">
                <Trophy className="w-9 h-9" />
              </div>
              <p className="text-sm font-bold text-[#2574C8] mt-3">Sky Dash Complete!</p>
              <h3 className="font-display text-3xl font-bold text-[#2D1B36] mt-1">
                Cloud Castle Champion!
              </h3>
              <p className="text-sm text-[#5E496A] mt-2 tabular-nums">
                Sky Score: <strong>{hud.score}</strong> · Stars Caught: <strong>{hud.stars}</strong>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={resetSky}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#2574C8] hover:bg-[#1E5FA6] rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Fly Again
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="px-5 py-3 text-sm font-bold text-[#2D1B36] bg-[#FAF8F5] hover:bg-[#F3ECF6] border border-[#EAE2EC] rounded-xl cursor-pointer"
                >
                  Back to Garage
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE2EC] p-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#5E496A]">
          Tap anywhere on the sky, press <strong>Space</strong>, or tap <strong>Jump & Flutter</strong> (tap twice in mid-air to double-jump!).
        </p>
        <button
          type="button"
          onClick={triggerJump}
          className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold text-white bg-[#2574C8] hover:bg-[#1E5FA6] rounded-xl active:scale-95 transition-all cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
          Jump & Flutter
        </button>
      </div>
    </div>
  );
};
