import { PrincessRacer } from '../../types';

export interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

/**
 * Draws a charming storybook princess + mount (unicorn, pegasus, pony, or dragon) on a 2D canvas.
 */
export function drawPrincessRacer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  racer: PrincessRacer,
  time: number,
  options: {
    scale?: number;
    isTurbo?: boolean;
    isRival?: boolean;
    companionEmoji?: string;
    isJumping?: boolean;
  } = {}
): void {
  const { scale = 1, isTurbo = false, isRival = false, companionEmoji, isJumping = false } = options;
  const gallop = isJumping ? 0.6 : Math.sin(time * (isTurbo ? 20 : 13));
  const bob = isJumping ? -3 : Math.sin(time * (isTurbo ? 20 : 13)) * 3.5;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Soft ground shadow (shrinks when jumping)
  ctx.save();
  ctx.fillStyle = 'rgba(45, 27, 54, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, isJumping ? 46 : 30 - bob, isJumping ? 28 : 42, isJumping ? 6 : 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rainbow turbo aura
  if (isTurbo) {
    const rainbow = ['#FF6B9D', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA'];
    rainbow.forEach((col, idx) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-40, -10 + idx * 6);
      ctx.quadraticCurveTo(-78, -6 + idx * 6 + Math.sin(time * 24 + idx) * 6, -112 - idx * 6, -10 + idx * 6);
      ctx.stroke();
      ctx.restore();
    });
  }

  // Flowing tail
  ctx.save();
  ctx.strokeStyle = racer.maneColor;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.quadraticCurveTo(-48, -4 + Math.sin(time * 14) * 8, -56, 10 + Math.cos(time * 14) * 6);
  ctx.stroke();
  ctx.restore();

  const bodyColor =
    racer.mountType === 'dragon'
      ? '#DDD6FE'
      : racer.mountType === 'pony'
      ? '#FEF3C7'
      : '#FFFFFF';
  const strokeColor = '#4A2B5B';

  // Animated legs
  const legAngles = [gallop * 0.55, -gallop * 0.55, -gallop * 0.45, gallop * 0.45];
  const legXs = [-20, -10, 14, 24];
  legXs.forEach((lx, i) => {
    ctx.save();
    ctx.translate(lx, 12);
    ctx.rotate(legAngles[i]);
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 18);
    ctx.stroke();

    // Hoof
    ctx.fillStyle = racer.accentColor;
    ctx.beginPath();
    ctx.arc(0, 19, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Mount torso
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 4, 32, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Saddle blanket
  ctx.fillStyle = racer.dressColor;
  ctx.beginPath();
  ctx.roundRect(-14, -10, 26, 17, 6);
  ctx.fill();
  ctx.strokeStyle = racer.accentColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Mount neck & head
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(18, -2);
  ctx.lineTo(30, -24);
  ctx.lineTo(42, -20);
  ctx.lineTo(33, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head oval
  ctx.beginPath();
  ctx.ellipse(39, -22, 14, 10, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ear
  ctx.beginPath();
  ctx.moveTo(30, -30);
  ctx.lineTo(33, -40);
  ctx.lineTo(39, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Unicorn horn or Dragon crest
  if (racer.mountType === 'unicorn' || racer.mountType === 'dragon') {
    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(41, -30);
    ctx.lineTo(54, -46);
    ctx.lineTo(47, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Eye & happy smile
  ctx.fillStyle = '#2D1B36';
  ctx.beginPath();
  ctx.arc(42, -23, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(43, -24, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Mane tufts
  ctx.fillStyle = racer.maneColor;
  ctx.beginPath();
  ctx.ellipse(27, -23, 6, 12, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Wings for Pegasus / Dragon (or Turbo mode!)
  if (racer.mountType === 'pegasus' || racer.mountType === 'dragon' || isTurbo) {
    const flap = Math.sin(time * 18) * 12;
    ctx.save();
    ctx.fillStyle = racer.mountType === 'dragon' ? '#C4B5FD' : '#FFFDF9';
    ctx.strokeStyle = racer.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -4);
    ctx.quadraticCurveTo(-22, -36 + flap, -42, -22 + flap);
    ctx.quadraticCurveTo(-24, -8 + flap * 0.4, -6, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Princess rider!
  // Streaming royal cape
  ctx.save();
  ctx.fillStyle = racer.dressColor;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(-6, -24);
  ctx.quadraticCurveTo(-30, -28 + Math.sin(time * 15) * 6, -42, -12 + Math.cos(time * 15) * 5);
  ctx.lineTo(-10, -8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Princess dress bodice
  ctx.fillStyle = racer.dressColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.lineTo(-4, -29);
  ctx.lineTo(8, -29);
  ctx.lineTo(13, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Princess head
  ctx.fillStyle = '#FDE2C8';
  ctx.beginPath();
  ctx.arc(2, -37, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flowing hair
  ctx.fillStyle = isRival ? '#7C2D12' : '#B45309';
  ctx.beginPath();
  ctx.arc(-1, -38, 10.5, Math.PI * 0.7, Math.PI * 1.9);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-10, -34, 8, 5, -0.3 + Math.sin(time * 12) * 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheek & smile
  ctx.fillStyle = '#F472B6';
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(6, -35, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2D1B36';
  ctx.beginPath();
  ctx.arc(6.5, -38, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Royal Gold Tiara
  ctx.fillStyle = '#FBBF24';
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-6, -45);
  ctx.lineTo(-4, -53);
  ctx.lineTo(1, -48);
  ctx.lineTo(5, -55);
  ctx.lineTo(9, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Companion pet floating on a tiny sparkle cloud behind the princess!
  if (companionEmoji && !isRival) {
    const petY = -44 + Math.sin(time * 6) * 5;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.ellipse(-44, petY + 8, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(companionEmoji, -44, petY);
    ctx.restore();
  }

  ctx.restore();
}

export function drawStorybookBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scroll: number,
  skyOnly = false
): void {
  // Golden-hour storybook sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
  skyGrad.addColorStop(0, '#CFE8FF');
  skyGrad.addColorStop(0.55, '#FDE8F3');
  skyGrad.addColorStop(1, '#FEF3C7');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Warm sun glow
  ctx.save();
  const sunGrad = ctx.createRadialGradient(width * 0.78, 70, 10, width * 0.78, 70, 130);
  sunGrad.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
  sunGrad.addColorStop(0.4, 'rgba(253, 224, 71, 0.35)');
  sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, height * 0.6);
  ctx.restore();

  // Soft parallax clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 230 - scroll * 0.12) % (width + 240) + (width + 240)) % (width + 240) - 120;
    const cy = 44 + (i % 3) * 28;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 8, 26, 0, Math.PI * 2);
    ctx.arc(cx + 46, cy, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant pastel castles
  for (let i = 0; i < 3; i++) {
    const castleX = ((i * 420 - scroll * 0.18) % (width + 420) + (width + 420)) % (width + 420) - 160;
    const baseY = skyOnly ? height * 0.72 : 178;
    ctx.save();
    ctx.fillStyle = '#EDE4F5';
    ctx.fillRect(castleX, baseY - 58, 66, 58);
    ctx.fillRect(castleX + 16, baseY - 92, 34, 42);
    // Rose spire roofs
    ctx.fillStyle = '#E6A0C4';
    ctx.beginPath();
    ctx.moveTo(castleX - 4, baseY - 58);
    ctx.lineTo(castleX + 10, baseY - 82);
    ctx.lineTo(castleX + 24, baseY - 58);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(castleX + 12, baseY - 92);
    ctx.lineTo(castleX + 33, baseY - 124);
    ctx.lineTo(castleX + 54, baseY - 92);
    ctx.fill();
    ctx.restore();
  }

  if (skyOnly) return;

  // Rolling emerald meadow hills
  ctx.fillStyle = '#A7DFB0';
  ctx.beginPath();
  ctx.moveTo(0, 195);
  for (let x = 0; x <= width + 60; x += 60) {
    const y = 172 + Math.sin((x + scroll * 0.35) * 0.008) * 18;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, 230);
  ctx.lineTo(0, 230);
  ctx.closePath();
  ctx.fill();

  // Foreground flower meadow strip above road
  ctx.fillStyle = '#7CC98C';
  ctx.fillRect(0, 196, width, 24);
  for (let i = 0; i < 20; i++) {
    const fx = ((i * 68 - scroll * 0.7) % (width + 68) + (width + 68)) % (width + 68) - 20;
    const fy = 204 + (i % 2) * 8;
    ctx.fillStyle = i % 3 === 0 ? '#F472B6' : i % 3 === 1 ? '#FDE047' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}
