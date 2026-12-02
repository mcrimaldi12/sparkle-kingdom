import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronUp, ChevronDown, RotateCcw, Volume2, Trophy, Sparkles, ArrowLeft } from 'lucide-react';
import { PrincessRacer } from '../../types';
import { useKingdom } from '../../context/KingdomContext';
import {
  SIGHT_WORDS,
  generateMathProblem,
  pickRandom,
  shuffleArray,
} from '../../data/curriculum';
import {
  playCountdownBeep,
  playGentleOops,
  playStarPing,
  playTurboBoost,
} from '../../utils/audio';
import {
  SparkleParticle,
  drawPrincessRacer,
  drawStorybookBackground,
} from './drawSprites';

interface UnicornGrandPrixProps {
  racer: PrincessRacer;
  onExit: () => void;
}

interface TrackItem {
  id: number;
  distance: number;
  lane: number; // 0, 1, 2
  kind: 'star' | 'boost' | 'puddle';
  collected?: boolean;
}

interface TurboChallenge {
  kind: 'math' | 'word';
  prompt: string;
  speak: string;
  answer: string;
  options: string[];
}

const TRACK_LENGTH = 5600;
const GATE_DISTANCES = [1500, 3100, 4550];
const LANE_YS = [265, 345, 425];
const CANVAS_W = 960;
const CANVAS_H = 480;

const RIVALS: { racer: PrincessRacer; baseSpeed: number; lane: number }[] = [
  {
    racer: {
      id: 'rival-pip',
      name: 'Princess Pip',
      mountName: 'Meadow Pony',
      mountType: 'pony',
      dressColor: '#0E9F8B',
      accentColor: '#F59E0B',
      maneColor: '#5EEAD4',
      speedRating: 4,
      boostRating: 4,
      unlockStars: 0,
      tagline: '',
    },
    baseSpeed: 335,
    lane: 0,
  },
  {
    racer: {
      id: 'rival-clover',
      name: 'Lady Violet',
      mountName: 'Silver Pegasus',
      mountType: 'pegasus',
      dressColor: '#7C3AED',
      accentColor: '#E9D5FF',
      maneColor: '#C4B5FD',
      speedRating: 4,
      boostRating: 4,
      unlockStars: 0,
      tagline: '',
    },
    baseSpeed: 320,
    lane: 2,
  },
];

function createTrackItems(): TrackItem[] {
  const items: TrackItem[] = [];
  let id = 1;
  for (let d = 480; d < TRACK_LENGTH - 300; d += 210) {
    // Skip right on top of magic gates
    if (GATE_DISTANCES.some((g) => Math.abs(g - d) < 170)) continue;

    const starLane = Math.floor(Math.random() * 3);
    items.push({ id: id++, distance: d, lane: starLane, kind: 'star' });

    if (id % 4 === 0) {
      const boostLane = (starLane + 1) % 3;
      items.push({ id: id++, distance: d + 85, lane: boostLane, kind: 'boost' });
    } else if (id % 3 === 0) {
      const puddleLane = (starLane + 2) % 3;
      items.push({ id: id++, distance: d + 50, lane: puddleLane, kind: 'puddle' });
    }
  }
  return items;
}

export const UnicornGrandPrix: React.FC<UnicornGrandPrixProps> = ({ racer, onExit }) => {
  const { state, companionPet, recordRaceResult, say } = useKingdom();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<'COUNTDOWN' | 'RACING' | 'GATE' | 'FINISHED'>('COUNTDOWN');
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [activeGate, setActiveGate] = useState<TurboChallenge | null>(null);
  const [gateWrongChoice, setGateWrongChoice] = useState<string | null>(null);
  const [hud, setHud] = useState({
    progress: 0,
    place: 1,
    starsCollected: 0,
    turboActive: false,
    speedMph: 24,
    rivalsProgress: [0, 0],
  });
  const [finishResult, setFinishResult] = useState<{
    place: number;
    starsCollected: number;
    bonusStars: number;
    timeSec: number;
  } | null>(null);

  // Mutable simulation ref for 60fps loop
  const simRef = useRef({
    lane: 1,
    visualY: LANE_YS[1],
    distance: 0,
    speed: 330,
    turboTimer: 0,
    splashTimer: 0,
    starsCollected: 0,
    nextGateIdx: 0,
    rivalsDist: [0, 0],
    items: createTrackItems(),
    particles: [] as SparkleParticle[],
    elapsedTime: 0,
    raceTimer: 0,
    phase: 'COUNTDOWN' as 'COUNTDOWN' | 'RACING' | 'GATE' | 'FINISHED',
  });

  const buildGateChallenge = useCallback(
    (gateIndex: number): TurboChallenge => {
      if (gateIndex % 2 === 0) {
        const p = generateMathProblem(state.grade === 1 ? 'add' : 'mix', state.grade);
        return {
          kind: 'math',
          prompt: p.question,
          speak: p.speak,
          answer: String(p.answer),
          options: p.options.map(String),
        };
      }
      const list = SIGHT_WORDS[state.grade];
      const target = pickRandom(list);
      const distractors = shuffleArray(list.filter((w) => w !== target)).slice(0, 3);
      return {
        kind: 'word',
        prompt: 'Tap the magic word you hear!',
        speak: `Turbo word! Tap the word: ${target}`,
        answer: target,
        options: shuffleArray([target, ...distractors]),
      };
    },
    [state.grade]
  );

  const resetRace = useCallback(() => {
    simRef.current = {
      lane: 1,
      visualY: LANE_YS[1],
      distance: 0,
      speed: 330,
      turboTimer: 0,
      splashTimer: 0,
      starsCollected: 0,
      nextGateIdx: 0,
      rivalsDist: [0, 0],
      items: createTrackItems(),
      particles: [],
      elapsedTime: 0,
      raceTimer: 0,
      phase: 'COUNTDOWN',
    };
    setActiveGate(null);
    setGateWrongChoice(null);
    setFinishResult(null);
    setCountdownNum(3);
    setPhase('COUNTDOWN');
  }, []);

  // Countdown sequence
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;
    simRef.current.phase = 'COUNTDOWN';
    playCountdownBeep(false, state.sfx);
    const t1 = window.setTimeout(() => {
      setCountdownNum(2);
      playCountdownBeep(false, state.sfx);
    }, 700);
    const t2 = window.setTimeout(() => {
      setCountdownNum(1);
      playCountdownBeep(false, state.sfx);
    }, 1400);
    const t3 = window.setTimeout(() => {
      setCountdownNum(0);
      playCountdownBeep(true, state.sfx);
      simRef.current.phase = 'RACING';
      setPhase('RACING');
    }, 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase, state.sfx]);

  const moveLane = useCallback((delta: -1 | 1) => {
    if (simRef.current.phase !== 'RACING') return;
    simRef.current.lane = Math.max(0, Math.min(2, simRef.current.lane + delta));
  }, []);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveLane(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moveLane]);

  // Canvas tap to pick lane directly
  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simRef.current.phase !== 'RACING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    if (relY < 305) simRef.current.lane = 0;
    else if (relY < 385) simRef.current.lane = 1;
    else simRef.current.lane = 2;
  };

  // Answer Turbo Gate
  const handleGateAnswer = (choice: string) => {
    if (!activeGate) return;
    if (choice === activeGate.answer) {
      playTurboBoost(state.sfx);
      simRef.current.turboTimer = 3.2;
      simRef.current.starsCollected += 2;
      simRef.current.nextGateIdx += 1;
      simRef.current.phase = 'RACING';
      setActiveGate(null);
      setGateWrongChoice(null);
      setPhase('RACING');
      say('Mega rainbow turbo boost!', 1.05);
    } else {
      playGentleOops(state.sfx);
      setGateWrongChoice(choice);
      window.setTimeout(() => setGateWrongChoice(null), 500);
    }
  };

  const skipGateCruise = () => {
    simRef.current.nextGateIdx += 1;
    simRef.current.phase = 'RACING';
    setActiveGate(null);
    setPhase('RACING');
  };

  // Main 60fps requestAnimationFrame loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let hudTick = 0;

    const spawnBurst = (x: number, y: number, colors: string[], count = 12) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 60 + Math.random() * 140;
        simRef.current.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 30,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color: colors[i % colors.length],
          size: 4 + Math.random() * 4,
        });
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const sim = simRef.current;
      sim.elapsedTime += dt;

      // Update simulation when racing
      if (sim.phase === 'RACING') {
        sim.raceTimer += dt;
        const basePlayerSpeed = 325 + racer.speedRating * 10;
        if (sim.turboTimer > 0) sim.turboTimer = Math.max(0, sim.turboTimer - dt);
        if (sim.splashTimer > 0) sim.splashTimer = Math.max(0, sim.splashTimer - dt);

        const targetSpeed =
          sim.turboTimer > 0
            ? basePlayerSpeed * 1.58
            : sim.splashTimer > 0
            ? basePlayerSpeed * 0.65
            : basePlayerSpeed;
        sim.speed += (targetSpeed - sim.speed) * Math.min(1, dt * 6);
        sim.distance += sim.speed * dt;

        // Smooth lane glide
        const targetY = LANE_YS[sim.lane];
        sim.visualY += (targetY - sim.visualY) * Math.min(1, dt * 14);

        // Update rivals with gentle rubber-banding so race stays exciting
        RIVALS.forEach((rv, idx) => {
          const gap = sim.distance - sim.rivalsDist[idx];
          const rubber = Math.max(-35, Math.min(45, gap * 0.12));
          const wave = Math.sin(sim.elapsedTime * 1.6 + idx * 2.1) * 18;
          sim.rivalsDist[idx] += (rv.baseSpeed + rubber + wave) * dt;
        });

        // Turbo trail particles
        if (sim.turboTimer > 0 && Math.random() < 0.7) {
          sim.particles.push({
            x: 185,
            y: sim.visualY + (Math.random() - 0.5) * 26,
            vx: -180 - Math.random() * 90,
            vy: (Math.random() - 0.5) * 40,
            life: 0,
            maxLife: 0.45,
            color: pickRandom(['#F472B6', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA']),
            size: 5 + Math.random() * 3,
          });
        }

        // Check collectibles & obstacles
        const playerWorldX = sim.distance;
        for (const item of sim.items) {
          if (item.collected) continue;
          if (item.lane === sim.lane && Math.abs(item.distance - playerWorldX) < 48) {
            item.collected = true;
            if (item.kind === 'star') {
              sim.starsCollected += 1;
              playStarPing(state.sfx);
              spawnBurst(230, sim.visualY - 10, ['#FBBF24', '#FEF08A', '#F472B6'], 12);
            } else if (item.kind === 'boost') {
              sim.turboTimer = Math.max(sim.turboTimer, 1.8);
              playTurboBoost(state.sfx);
              spawnBurst(230, sim.visualY, ['#38BDF8', '#F472B6', '#FBBF24'], 16);
            } else if (item.kind === 'puddle') {
              if (sim.turboTimer <= 0) {
                sim.splashTimer = 0.65;
                playGentleOops(state.sfx);
                spawnBurst(220, sim.visualY + 14, ['#60A5FA', '#BAE6FD', '#FFFFFF'], 10);
              }
            }
          }
        }

        // Trigger Magic Turbo Gate?
        if (
          sim.nextGateIdx < GATE_DISTANCES.length &&
          sim.distance >= GATE_DISTANCES[sim.nextGateIdx]
        ) {
          sim.phase = 'GATE';
          const challenge = buildGateChallenge(sim.nextGateIdx);
          setActiveGate(challenge);
          setPhase('GATE');
          say(challenge.speak, 0.94);
        }

        // Check Finish Line!
        if (sim.distance >= TRACK_LENGTH) {
          sim.phase = 'FINISHED';
          const aheadCount = sim.rivalsDist.filter((d) => d > sim.distance).length;
          const place = aheadCount + 1;
          const bonusStars = place === 1 ? 5 : place === 2 ? 3 : 2;
          const totalEarned = Math.min(12, Math.floor(sim.starsCollected / 2) + bonusStars);
          setFinishResult({
            place,
            starsCollected: sim.starsCollected,
            bonusStars: totalEarned,
            timeSec: Number(sim.raceTimer.toFixed(1)),
          });
          setPhase('FINISHED');
          recordRaceResult(place === 1, totalEarned);
          say(
            place === 1
              ? `First place! Hooray, ${state.name}! You won the Royal Grand Prix!`
              : `Awesome race, ${state.name}! You finished in ${place === 2 ? 'second' : 'third'} place!`,
            0.96
          );
        }
      }

      // Update particles
      sim.particles = sim.particles.filter((p) => {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        return p.life < p.maxLife;
      });

      // Render Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawStorybookBackground(ctx, CANVAS_W, CANVAS_H, sim.distance);

          // 3-lane cobblestone & rose racetrack
          ctx.fillStyle = '#F7EFE5';
          ctx.fillRect(0, 220, CANVAS_W, 260);

          // Subtle alternating lane tints
          ctx.fillStyle = '#F2E7D9';
          ctx.fillRect(0, 305, CANVAS_W, 80);

          // Top & bottom floral wooden fences
          ctx.fillStyle = '#C92A76';
          ctx.fillRect(0, 220, CANVAS_W, 7);
          ctx.fillStyle = '#D9920B';
          ctx.fillRect(0, 470, CANVAS_W, 10);

          // Dashed lane lines
          ctx.strokeStyle = 'rgba(201, 42, 118, 0.28)';
          ctx.lineWidth = 3;
          ctx.setLineDash([28, 22]);
          ctx.lineDashOffset = sim.distance * 0.9;
          [305, 385].forEach((ly) => {
            ctx.beginPath();
            ctx.moveTo(0, ly);
            ctx.lineTo(CANVAS_W, ly);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // Draw Magic Turbo Gates on track
          const playerScreenX = 215;
          GATE_DISTANCES.forEach((gd, idx) => {
            const gx = playerScreenX + (gd - sim.distance);
            if (gx > -80 && gx < CANVAS_W + 100) {
              const passed = idx < sim.nextGateIdx;
              ctx.save();
              ctx.strokeStyle = passed ? '#0E9F8B' : '#C92A76';
              ctx.lineWidth = 10;
              ctx.beginPath();
              ctx.moveTo(gx, 222);
              ctx.lineTo(gx, 470);
              ctx.stroke();

              // Sparkling arch banner
              ctx.fillStyle = passed ? '#0E9F8B' : '#C92A76';
              ctx.beginPath();
              ctx.roundRect(gx - 54, 186, 108, 34, 10);
              ctx.fill();
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(passed ? 'BOOSTED!' : 'TURBO GATE', gx, 207);
              ctx.restore();
            }
          });

          // Draw Finish Line Checkered Arch
          const finX = playerScreenX + (TRACK_LENGTH - sim.distance);
          if (finX > -120 && finX < CANVAS_W + 120) {
            const sq = 20;
            for (let row = 0; row < 12; row++) {
              for (let col = 0; col < 2; col++) {
                ctx.fillStyle = (row + col) % 2 === 0 ? '#2D1B36' : '#FFFFFF';
                ctx.fillRect(finX + col * sq, 226 + row * sq, sq, sq);
              }
            }
            ctx.fillStyle = '#D9920B';
            ctx.beginPath();
            ctx.roundRect(finX - 38, 178, 116, 38, 12);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('FINISH', finX + 20, 203);
          }

          // Draw Collectibles & Obstacles
          for (const item of sim.items) {
            if (item.collected) continue;
            const ix = playerScreenX + (item.distance - sim.distance);
            if (ix < -60 || ix > CANVAS_W + 60) continue;
            const iy = LANE_YS[item.lane];

            if (item.kind === 'star') {
              const pulse = 1 + Math.sin(sim.elapsedTime * 7 + item.id) * 0.12;
              ctx.save();
              ctx.translate(ix, iy - 4);
              ctx.scale(pulse, pulse);
              ctx.fillStyle = '#FBBF24';
              ctx.strokeStyle = '#B45309';
              ctx.lineWidth = 2;
              ctx.beginPath();
              for (let p = 0; p < 5; p++) {
                const a1 = (p * 4 * Math.PI) / 5 - Math.PI / 2;
                const a2 = a1 + (2 * Math.PI) / 10;
                ctx.lineTo(Math.cos(a1) * 16, Math.sin(a1) * 16);
                ctx.lineTo(Math.cos(a2) * 7, Math.sin(a2) * 7);
              }
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            } else if (item.kind === 'boost') {
              ctx.save();
              const grad = ctx.createLinearGradient(ix - 30, iy, ix + 30, iy);
              grad.addColorStop(0, '#F472B6');
              grad.addColorStop(0.5, '#FBBF24');
              grad.addColorStop(1, '#38BDF8');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.roundRect(ix - 34, iy - 14, 68, 28, 10);
              ctx.fill();
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 15px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('» »', ix, iy + 5);
              ctx.restore();
            } else {
              // Playful water puddle
              ctx.save();
              ctx.fillStyle = '#7DD3FC';
              ctx.strokeStyle = '#0284C7';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(ix, iy + 10, 28, 13, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = 'rgba(255,255,255,0.65)';
              ctx.beginPath();
              ctx.ellipse(ix - 8, iy + 7, 10, 4, -0.1, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          // Sort racers by Y so lower lane draws in front
          const drawList: { y: number; draw: () => void }[] = [
            {
              y: sim.visualY,
              draw: () =>
                drawPrincessRacer(ctx, playerScreenX, sim.visualY - 12, racer, sim.elapsedTime, {
                  scale: 1.05,
                  isTurbo: sim.turboTimer > 0,
                  companionEmoji: companionPet.emoji,
                }),
            },
          ];

          RIVALS.forEach((rv, idx) => {
            const rx = playerScreenX + (sim.rivalsDist[idx] - sim.distance);
            if (rx > -140 && rx < CANVAS_W + 140) {
              const ry = LANE_YS[rv.lane];
              drawList.push({
                y: ry,
                draw: () =>
                  drawPrincessRacer(ctx, rx, ry - 12, rv.racer, sim.elapsedTime + idx, {
                    scale: 0.92,
                    isRival: true,
                  }),
              });
            }
          });

          drawList.sort((a, b) => a.y - b.y).forEach((entry) => entry.draw());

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

      // Throttled HUD update (~10Hz)
      hudTick += dt;
      if (hudTick >= 0.1) {
        hudTick = 0;
        const aheadCount = sim.rivalsDist.filter((d) => d > sim.distance).length;
        setHud({
          progress: Math.min(100, Math.round((sim.distance / TRACK_LENGTH) * 100)),
          place: aheadCount + 1,
          starsCollected: sim.starsCollected,
          turboActive: sim.turboTimer > 0,
          speedMph: Math.round(sim.speed / 12),
          rivalsProgress: sim.rivalsDist.map((d) => Math.min(100, Math.round((d / TRACK_LENGTH) * 100))),
        });
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [buildGateChallenge, companionPet.emoji, racer, recordRaceResult, say, state.name, state.sfx]);

  const placeText = hud.place === 1 ? '1st Place' : hud.place === 2 ? '2nd Place' : '3rd Place';

  return (
    <div className="space-y-4">
      {/* Top Race HUD Bar */}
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
            <p className="text-xs font-semibold text-[#6E587A]">Unicorn Starlight Grand Prix</p>
            <p className="font-display font-bold text-base text-[#2D1B36]">
              {racer.name} & {racer.mountName}
            </p>
          </div>
        </div>

        {/* Distance Progress Track */}
        <div className="flex-1 min-w-[200px] max-w-md">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5E496A] mb-1.5 tabular-nums">
            <span>{placeText}</span>
            <span>{hud.progress}% to Castle Finish</span>
          </div>
          <div className="relative h-3 bg-[#F3ECF6] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C92A76] to-[#D9920B] rounded-full transition-all duration-150"
              style={{ width: `${hud.progress}%` }}
            />
          </div>
        </div>

        {/* Live Metrics */}
        <div className="flex items-center gap-5 text-sm font-bold tabular-nums">
          <span className="text-[#D9920B]">⭐ {hud.starsCollected}</span>
          <span className={hud.turboActive ? 'text-[#C92A76]' : 'text-[#2D1B36]'}>
            {hud.speedMph} mph{hud.turboActive ? ' · TURBO' : ''}
          </span>
        </div>
      </div>

      {/* Main Race Canvas Container */}
      <div className="relative rounded-3xl overflow-hidden border border-[#EAE2EC] bg-[#FAF8F5] shadow-xs">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handleCanvasPointer}
          className="w-full h-auto block cursor-pointer touch-none"
        />

        {/* 3-2-1 Countdown Overlay */}
        {phase === 'COUNTDOWN' && (
          <div className="absolute inset-0 bg-[#2D1B36]/30 flex items-center justify-center">
            <div className="bg-white rounded-3xl px-10 py-6 text-center shadow-xl border border-[#EAE2EC] animate-pop">
              <p className="text-sm font-bold text-[#C92A76]">Get Ready, {state.name}!</p>
              <p className="font-display text-6xl font-bold text-[#2D1B36] mt-1 tabular-nums">
                {countdownNum > 0 ? countdownNum : 'GO!'}
              </p>
            </div>
          </div>
        )}

        {/* Turbo Gate Challenge Modal */}
        {phase === 'GATE' && activeGate && (
          <div className="absolute inset-0 bg-[#2D1B36]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-[#EAE2EC] max-w-lg w-full p-6 sm:p-7 text-center shadow-2xl animate-pop">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#C92A76]">
                <Sparkles className="w-4 h-4" />
                <span>Magic Turbo Boost Gate · +2 Stars</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#2D1B36] mt-2 tabular-nums">
                {activeGate.prompt}
              </h3>

              <button
                type="button"
                onClick={() => say(activeGate.speak, 0.9)}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-[#2574C8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Hear Clue Again
              </button>

              <div className="grid grid-cols-2 gap-3 mt-5">
                {activeGate.options.map((opt) => {
                  const isWrong = gateWrongChoice === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleGateAnswer(opt)}
                      className={`py-4 px-3 rounded-2xl text-xl sm:text-2xl font-bold border-2 transition-all cursor-pointer tabular-nums ${
                        isWrong
                          ? 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C] animate-shake'
                          : 'bg-[#FAF8F5] border-[#E5D7EC] text-[#2D1B36] hover:border-[#C92A76] hover:bg-[#FDF2F8]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={skipGateCruise}
                className="mt-4 text-xs font-semibold text-[#6E587A] hover:text-[#2D1B36] cursor-pointer"
              >
                Continue cruising without boost →
              </button>
            </div>
          </div>
        )}

        {/* Finish Line Podium Overlay */}
        {phase === 'FINISHED' && finishResult && (
          <div className="absolute inset-0 bg-[#2D1B36]/55 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-[#EAE2EC] max-w-md w-full p-7 text-center shadow-2xl animate-pop">
              <div className="w-16 h-16 rounded-2xl bg-[#FEF3C7] text-[#D9920B] mx-auto flex items-center justify-center">
                <Trophy className="w-9 h-9" />
              </div>
              <p className="text-sm font-bold text-[#C92A76] mt-3">
                {finishResult.place === 1
                  ? 'Grand Prix Champion!'
                  : finishResult.place === 2
                  ? 'Silver Ribbon Finish!'
                  : 'Bronze Ribbon Finish!'}
              </p>
              <h3 className="font-display text-3xl font-bold text-[#2D1B36] mt-1">
                {finishResult.place === 1
                  ? `1st Place, ${state.name}!`
                  : `${finishResult.place === 2 ? '2nd' : '3rd'} Place, ${state.name}!`}
              </h3>
              <p className="text-sm text-[#5E496A] mt-2 tabular-nums">
                Race Time: {finishResult.timeSec}s · Track Stars: {finishResult.starsCollected} ·{' '}
                <strong className="text-[#D9920B]">+{finishResult.bonusStars} Royal Stars Added</strong>
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={resetRace}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#C92A76] hover:bg-[#AE2164] rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="px-5 py-3 text-sm font-bold text-[#2D1B36] bg-[#FAF8F5] hover:bg-[#F3ECF6] border border-[#EAE2EC] rounded-xl cursor-pointer"
                >
                  Choose Another Racer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Big Kid-Friendly Touch & Keyboard Controls */}
      <div className="bg-white rounded-2xl border border-[#EAE2EC] p-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#5E496A]">
          Tap any lane on the track, press <strong>Up / Down</strong> arrow keys, or use the steering buttons!
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => moveLane(-1)}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-bold text-[#2D1B36] bg-[#FAF8F5] hover:bg-[#FDF2F8] border-2 border-[#E5D7EC] hover:border-[#C92A76] rounded-xl active:scale-95 transition-all cursor-pointer"
          >
            <ChevronUp className="w-5 h-5 text-[#C92A76]" />
            Move Up
          </button>
          <button
            type="button"
            onClick={() => moveLane(1)}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-bold text-[#2D1B36] bg-[#FAF8F5] hover:bg-[#FDF2F8] border-2 border-[#E5D7EC] hover:border-[#C92A76] rounded-xl active:scale-95 transition-all cursor-pointer"
          >
            <ChevronDown className="w-5 h-5 text-[#C92A76]" />
            Move Down
          </button>
        </div>
      </div>
    </div>
  );
};
