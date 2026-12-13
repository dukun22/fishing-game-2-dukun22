// render-scene.js — layered painted waters: sky, hills, dock, waves, underwater life, fish.
import { clamp, lerp, mulberry32, hashSeed } from './utils.js';
import { WATER_Y } from './casting.js';

export const VIEW_W = 1280, VIEW_H = 480;

function skyGradient(ctx, spot, clockMin) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  const dusk = clamp((clockMin - 1020) / 120, 0, 1); // after 17:00 the light warms
  g.addColorStop(0, spot.sky[2]); g.addColorStop(0.55, spot.sky[1]); g.addColorStop(1, spot.sky[0]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, WATER_Y + 2);
  if (dusk > 0) { ctx.fillStyle = `rgba(255,110,60,${dusk * 0.18})`; ctx.fillRect(0, 0, VIEW_W, WATER_Y); }
}
function drawSunMoon(ctx, spot, clockMin, t) {
  const night = spot.scenery === 'reef' || clockMin > 1110;
  const fx = 180 + clamp((clockMin - 360) / 780, 0, 1) * 880;
  const fy = 210 - Math.sin(clamp((clockMin - 360) / 780, 0, 1) * Math.PI) * 130;
  if (night) {
    const rng = mulberry32(hashSeed(spot.id + 'stars'));
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 90; i++) {
      const sx = rng() * VIEW_W, sy = rng() * 220, tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
      ctx.globalAlpha = 0.35 + tw * 0.65;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f6f1d8';
    ctx.beginPath(); ctx.arc(1080, 78, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = spot.sky[2];
    ctx.beginPath(); ctx.arc(1064, 68, 26, 0, Math.PI * 2); ctx.fill();
  } else {
    const glow = ctx.createRadialGradient(fx, fy, 8, fx, fy, 130);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(0.25, 'rgba(255,205,110,0.55)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(fx, fy, 130, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(fx, fy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(fx, fy, 27, 0, Math.PI * 2); ctx.fill();
  }
  return { x: night ? 1080 : fx, y: night ? 78 : fy };
}
function drawClouds(ctx, spot, t) {
  const night = spot.scenery === 'reef';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + t * (6 + i * 2)) % (VIEW_W + 240)) - 120;
    const cy = 42 + (i % 3) * 38, s = 0.62 + (i % 3) * 0.26;
    ctx.fillStyle = night ? 'rgba(90,100,160,0.30)' : 'rgba(255,205,190,0.55)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 7 * s, 56 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = night ? 'rgba(140,150,205,0.35)' : 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 30 * s, cy + 5, 34 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 4, 38 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 4 * s, cy - 10 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // distant birds
  ctx.strokeStyle = night ? 'rgba(200,205,255,0.5)' : 'rgba(43,45,66,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 310 + t * 22) % (VIEW_W + 80)) - 40, by = 66 + Math.sin(t * 1.4 + i * 2) * 9 + i * 7;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
}
function hillPath(ctx, baseY, amp, seed, color) {
  const rng = mulberry32(hashSeed(seed));
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.004 + rng() * 2)) * amp - rng() * 14);
  ctx.lineTo(VIEW_W, WATER_Y); ctx.closePath(); ctx.fill();
}
function drawTree(ctx, x, y, s, color, kind) {
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(x - 3 * s, y - 34 * s, 6 * s, 34 * s);
  ctx.fillStyle = color;
  if (kind === 'pine') {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - (26 - i * 6) * s, y - (26 + i * 20) * s);
      ctx.lineTo(x + (26 - i * 6) * s, y - (26 + i * 20) * s);
      ctx.lineTo(x, y - (62 + i * 20) * s);
      ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'palm') {
    ctx.strokeStyle = color; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.beginPath(); ctx.moveTo(x, y - 38 * s);
      ctx.quadraticCurveTo(x + Math.cos(a) * 34 * s, y - 38 * s - Math.sin(a) * 30 * s,
        x + Math.cos(a) * 52 * s, y - 30 * s - Math.sin(a) * 18 * s);
      ctx.stroke();
    }
  } else {
    ctx.beginPath(); ctx.arc(x, y - 48 * s, 26 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 20 * s, y - 34 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 20 * s, y - 34 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
  }
}
function drawScenery(ctx, spot, t) {
  hillPath(ctx, WATER_Y - 58, 66, spot.id + 'far', spot.hillFar);
  hillPath(ctx, WATER_Y - 26, 42, spot.id + 'near', spot.hill);
  const rng = mulberry32(hashSeed(spot.id + 'trees'));
  const kind = spot.scenery === 'highland' ? 'pine' : spot.scenery === 'coral' || spot.scenery === 'reef' ? 'palm' : 'round';
  for (let i = 0; i < 16; i++) {
    const x = 20 + rng() * (VIEW_W - 40);
    if (x > 120 && x < 430) continue; // keep the dock clear
    drawTree(ctx, x, WATER_Y - 6 - rng() * 22, 0.55 + rng() * 0.6, spot.hill, kind);
  }
  if (spot.scenery === 'mangrove') {
    ctx.strokeStyle = '#4c3f2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const x of [520, 640, 900, 1060, 1180]) {
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(x, WATER_Y - 8);
        ctx.quadraticCurveTo(x + i * 16, WATER_Y + 18, x + i * 26, WATER_Y + 42);
        ctx.stroke();
      }
    }
  }
  if (spot.scenery === 'lotus') {
    for (let i = 0; i < 14; i++) {
      const x = 470 + ((i * 173) % 760), y = WATER_Y + 22 + ((i * 47) % 92);
      ctx.fillStyle = 'rgba(62,140,90,0.9)';
      ctx.beginPath(); ctx.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = '#ef6f9c';
        for (let p = -1; p <= 1; p++) {
          ctx.beginPath(); ctx.ellipse(x + p * 8, y - 9, 6, 11, p * 0.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 8, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}
function drawWater(ctx, spot, t, sun) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  g.addColorStop(0, spot.water[0]); g.addColorStop(0.45, spot.water[1]); g.addColorStop(1, spot.water[2]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, VIEW_W, VIEW_H - WATER_Y);
  // sun glitter path
  ctx.fillStyle = spot.scenery === 'reef' ? 'rgba(246,241,216,0.35)' : 'rgba(255,225,150,0.5)';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 3.4;
    const spread = 26 + i * 2.6;
    const x = sun.x + Math.sin(i * 12.9 + t * 1.7) * spread;
    ctx.globalAlpha = 0.5 - i * 0.008;
    ctx.fillRect(x - 14 - i * 0.4, y, 28 + i * 0.8, 2.4);
  }
  ctx.globalAlpha = 1;
  // wave strokes
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 16 + row * 21;
    for (let i = 0; i < 12; i++) {
      const x = ((i * 137 + row * 61 + t * (14 + row * 4)) % (VIEW_W + 90)) - 45;
      const w = 26 + row * 7;
      ctx.globalAlpha = 0.32 - row * 0.03;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 4 - row, x + w, y);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // underwater silhouettes: weed, rocks, coral
  const rng = mulberry32(hashSeed(spot.id + 'under'));
  for (let i = 0; i < 22; i++) {
    const x = 430 + rng() * 830, h = 26 + rng() * 54;
    ctx.strokeStyle = spot.scenery === 'coral' ? 'rgba(255,143,163,0.55)' : 'rgba(46,120,90,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, VIEW_H);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.6 + i) * 9, VIEW_H - h * 0.6, x + Math.sin(t * 1.6 + i + 1) * 13, VIEW_H - h);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,40,55,0.35)';
  for (let i = 0; i < 9; i++) {
    const x = 460 + rng() * 800;
    ctx.beginPath(); ctx.ellipse(x, VIEW_H - 6, 34 + rng() * 40, 13 + rng() * 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  if (spot.scenery === 'coral' || spot.scenery === 'reef') {
    for (let i = 0; i < 12; i++) {
      const x = 500 + rng() * 740, y = VIEW_H - 18 - rng() * 36;
      ctx.fillStyle = ['rgba(255,143,163,0.8)', 'rgba(255,183,105,0.8)', 'rgba(199,155,242,0.8)'][i % 3];
      ctx.beginPath(); ctx.arc(x, y, 7 + rng() * 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 13, y + 4, 5 + rng() * 6, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function drawDockAndBoat(ctx, spot, t) {
  // sandy bank at left
  ctx.fillStyle = spot.sand;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y - 2);
  ctx.quadraticCurveTo(190, WATER_Y - 20, 400, WATER_Y + 30);
  ctx.quadraticCurveTo(300, WATER_Y + 92, 210, VIEW_H);
  ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.beginPath(); ctx.ellipse(120, WATER_Y + 58, 150, 20, 0, 0, Math.PI * 2); ctx.fill();
  // grass tufts and pebbles on the bank
  const bankRng = mulberry32(hashSeed(spot.id + 'bank'));
  ctx.strokeStyle = 'rgba(70,130,80,0.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const gx = 14 + bankRng() * 300, gy = WATER_Y + 16 + bankRng() * 120;
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath(); ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + b * 4, gy - 9, gx + b * 7, gy - 15 - bankRng() * 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(120,110,95,0.7)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(20 + bankRng() * 320, WATER_Y + 30 + bankRng() * 110, 4 + bankRng() * 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // wooden dock planks reaching over the water
  const dockY = WATER_Y - 12;
  for (let i = 0; i < 9; i++) {
    const x = 96 + i * 40;
    ctx.fillStyle = i % 2 ? '#9a6b44' : '#a97a4f';
    ctx.fillRect(x, dockY, 38, 11);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x, dockY + 8, 38, 3);
    ctx.fillStyle = '#5c4033';
    ctx.beginPath(); ctx.arc(x + 7, dockY + 5, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 31, dockY + 5, 2, 0, Math.PI * 2); ctx.fill();
  }
  for (const x of [120, 240, 360, 440]) {
    ctx.fillStyle = '#6b4a30'; ctx.fillRect(x, dockY + 8, 13, 74);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(x + 6, WATER_Y + 40 + Math.sin(t * 2 + x) * 2, 17, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // little boat bobbing at the dock end
  const bx = 486, by = WATER_Y + 26 + Math.sin(t * 1.5) * 3;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 1.5 + 0.6) * 0.03);
  ctx.fillStyle = '#b3543e';
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(56, 0); ctx.lineTo(38, 24); ctx.lineTo(-34, 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e07a5f'; ctx.fillRect(-52, -6, 108, 8);
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-30, 2, 56, 6);
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(28, 4); ctx.lineTo(58, 26); ctx.stroke(); // oar
  ctx.restore();
  // lantern post, lit at dusk and on the night reef
  ctx.fillStyle = '#4c3a28'; ctx.fillRect(404, dockY - 86, 7, 86);
  ctx.fillRect(404, dockY - 90, 34, 6);
  const lit = spot.scenery === 'reef';
  if (lit) {
    const glow = ctx.createRadialGradient(430, dockY - 70, 4, 430, dockY - 70, 62);
    glow.addColorStop(0, 'rgba(255,209,102,0.85)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(430, dockY - 70, 62, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#37415c'; ctx.fillRect(419, dockY - 84, 22, 28);
  ctx.fillStyle = lit ? '#ffd166' : '#d9e6ec'; ctx.fillRect(423, dockY - 80, 14, 20);
  // bucket + tackle box on the dock
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.moveTo(150, dockY - 24); ctx.lineTo(182, dockY - 24); ctx.lineTo(178, dockY); ctx.lineTo(154, dockY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fd0e8'; ctx.fillRect(152, dockY - 24, 28, 5);
  ctx.fillStyle = '#2a7f62'; ctx.fillRect(196, dockY - 18, 44, 18);
  ctx.fillStyle = '#1f5f49'; ctx.fillRect(196, dockY - 22, 44, 6);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(213, dockY - 14, 9, 7);
}

/** Draw one fish. size = body length in px; flip faces left. */
export function drawFishShape(ctx, x, y, size, species, flip = false, t = 0, alpha = 1) {
  const [main, dark, detail] = species.colors;
  const wag = Math.sin(t * 9 + x * 0.05) * 0.16;
  ctx.save();
  ctx.translate(x, y); ctx.scale(flip ? -1 : 1, 1); ctx.globalAlpha = alpha;
  const L = size, H = species.body === 'deep' ? size * 0.52 : species.body === 'eel' ? size * 0.2 : size * 0.36;
  if (species.body === 'ray') {
    ctx.fillStyle = main;
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.55, H * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-L * 0.5, 0); ctx.quadraticCurveTo(-L * 0.95, 8 + wag * 30, -L * 1.25, 2); ctx.stroke();
  } else if (species.body === 'eel') {
    ctx.strokeStyle = main; ctx.lineWidth = H; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-L * 0.55, Math.sin(t * 6) * 6);
    ctx.quadraticCurveTo(-L * 0.1, Math.sin(t * 6 + 2) * 12, L * 0.42, 0);
    ctx.stroke();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(L * 0.42, 0, H * 0.62, 0, Math.PI * 2); ctx.fill();
  } else {
    // tail fin
    ctx.fillStyle = dark;
    ctx.save(); ctx.translate(-L * 0.42, 0); ctx.rotate(wag);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-L * 0.3, -H * 0.62); ctx.lineTo(-L * 0.24, 0); ctx.lineTo(-L * 0.3, H * 0.62); ctx.closePath(); ctx.fill();
    ctx.restore();
    // body
    const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    grad.addColorStop(0, dark); grad.addColorStop(0.45, main); grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-L * 0.48, 0);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.62, L * 0.3, -H * 0.34);
    ctx.quadraticCurveTo(L * 0.55, -H * 0.1, L * 0.55, 0);
    ctx.quadraticCurveTo(L * 0.55, H * 0.12, L * 0.3, H * 0.36);
    ctx.quadraticCurveTo(-L * 0.1, H * 0.62, -L * 0.48, 0);
    ctx.fill();
    // dorsal + pectoral fins
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(-L * 0.08, -H * 0.42); ctx.quadraticCurveTo(L * 0.1, -H * 0.85, L * 0.26, -H * 0.4); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(L * 0.12, H * 0.18); ctx.rotate(0.6 + wag);
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.14, H * 0.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // patterns
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.52, H * 0.56, 0, 0, Math.PI * 2); ctx.clip();
    if (species.pattern === 'bands') {
      ctx.fillStyle = detail; ctx.globalAlpha = alpha * 0.55;
      for (let i = 0; i < 4; i++) ctx.fillRect(-L * 0.34 + i * L * 0.2, -H, L * 0.09, H * 2);
    } else if (species.pattern === 'stripe') {
      ctx.fillStyle = detail; ctx.globalAlpha = alpha * 0.8;
      ctx.fillRect(-L * 0.5, -H * 0.13, L, H * 0.26);
    } else if (species.pattern === 'spots' || species.pattern === 'glow') {
      ctx.fillStyle = detail;
      const rng = mulberry32(hashSeed(species.id));
      for (let i = 0; i < 14; i++) {
        ctx.globalAlpha = alpha * (species.pattern === 'glow' ? 0.95 : 0.6);
        ctx.beginPath(); ctx.arc(-L * 0.4 + rng() * L * 0.8, -H * 0.4 + rng() * H * 0.8, 2 + rng() * size * 0.045, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    if (species.body === 'catfish') {
      ctx.strokeStyle = detail; ctx.lineWidth = 2;
      for (const dy of [-4, 0, 5]) {
        ctx.beginPath(); ctx.moveTo(L * 0.52, dy);
        ctx.quadraticCurveTo(L * 0.75, dy * 2.4 + wag * 14, L * 0.92, dy * 3.2);
        ctx.stroke();
      }
    }
    if (species.id === 'lantern-angler') {
      ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(L * 0.3, -H * 0.4); ctx.quadraticCurveTo(L * 0.55, -H * 1.05, L * 0.72, -H * 0.8); ctx.stroke();
      const glow = ctx.createRadialGradient(L * 0.72, -H * 0.8, 1, L * 0.72, -H * 0.8, 26);
      glow.addColorStop(0, 'rgba(255,209,102,0.95)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(L * 0.72, -H * 0.8, 26, 0, Math.PI * 2); ctx.fill();
    }
  }
  // eye + gill + mouth
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#14202b';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.12, Math.max(2, size * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.4, -H * 0.16, Math.max(1, size * 0.018), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,43,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(L * 0.26, 0, H * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

export function drawAmbientFish(ctx, ambient, t) {
  for (const f of ambient) {
    const x = 460 + ((f.offset + t * f.speed) % 820);
    const flip = f.speed < 0;
    const fx = flip ? 1280 - (x - 460) : x;
    drawFishShape(ctx, fx, f.y + Math.sin(t * 1.8 + f.offset) * 5, f.size, f.species, flip, t, 0.5);
  }
}
export function drawSplashParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function drawRipples(ctx, ripples, t) {
  for (const r of ripples) {
    const age = t - r.born;
    if (age < 0 || age > 1.6) continue;
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - age / 1.6)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 + age * 44, 3 + age * 13, 0, 0, Math.PI * 2); ctx.stroke();
  }
}
/** Full backdrop for a spot at a given clock time. Returns the sun/moon position. */
export function drawScene(ctx, spot, clockMin, t) {
  skyGradient(ctx, spot, clockMin);
  const sun = drawSunMoon(ctx, spot, clockMin, t);
  drawClouds(ctx, spot, t);
  drawScenery(ctx, spot, t);
  drawWater(ctx, spot, t, sun);
  drawDockAndBoat(ctx, spot, t);
  return sun;
}
export { lerp };
