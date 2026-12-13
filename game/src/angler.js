// angler.js — the fisher character, drawn in code: hat, vest, boots and a bending rod.
import { clamp } from './utils.js';

/** Pose: idle | casting | waiting | reeling | celebrating. rodBend 0..1, aim lifts the rod. */
export function drawAngler(ctx, x, y, pose, t, rodBend = 0.15, aim = 0.55) {
  const bob = Math.sin(t * 1.8) * 1.6;
  const lean = pose === 'reeling' ? -0.16 - rodBend * 0.12 : pose === 'casting' ? 0.14 : pose === 'celebrating' ? -0.05 : 0.03;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(lean);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(4, 64, 42, 8, 0, 0, Math.PI * 2); ctx.fill();
  // legs + boots
  ctx.strokeStyle = '#3d5a73'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 18); ctx.lineTo(-16, 56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, 18); ctx.lineTo(20, 56); ctx.stroke();
  ctx.fillStyle = '#5c3d2e';
  ctx.fillRect(-28, 54, 24, 9); ctx.fillRect(10, 54, 26, 9);
  // torso: teal shirt + orange fishing vest with pockets
  ctx.fillStyle = '#1a8a7d';
  ctx.beginPath(); ctx.roundRect(-17, -34, 36, 56, 12); ctx.fill();
  ctx.fillStyle = '#e07a3f';
  ctx.beginPath(); ctx.roundRect(-17, -30, 15, 50, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(6, -30, 13, 50, 7); ctx.fill();
  ctx.fillStyle = '#c65f2a';
  ctx.fillRect(-15, -6, 11, 12); ctx.fillRect(8, -6, 10, 12); ctx.fillRect(-15, 10, 11, 9);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(1, -18, 4, 0, Math.PI * 2); ctx.fill();
  // red neckerchief, fluttering a little in the sea breeze
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.moveTo(-8, -36); ctx.lineTo(12, -36); ctx.lineTo(2, -24); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-8, -34);
  ctx.quadraticCurveTo(-22, -30 + Math.sin(t * 6) * 3, -26, -22 + Math.sin(t * 6 + 1) * 4);
  ctx.lineTo(-10, -26); ctx.closePath(); ctx.fill();
  // head, hair, straw hat
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(2, -50, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3226';
  ctx.beginPath(); ctx.arc(-6, -56, 10, Math.PI * 0.6, Math.PI * 1.7); ctx.fill();
  ctx.fillStyle = '#2b2d42';
  ctx.beginPath(); ctx.arc(10, -51, 2.2, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(8, -43, 5, 0.15, Math.PI * 0.75); ctx.stroke(); // smile
  ctx.fillStyle = '#f2d492';
  ctx.beginPath(); ctx.ellipse(1, -63, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c478';
  ctx.beginPath(); ctx.roundRect(-14, -80, 30, 18, 8); ctx.fill();
  ctx.fillStyle = '#e07a5f'; ctx.fillRect(-14, -68, 30, 6);
  // arms reaching to the rod grip
  const gripX = pose === 'celebrating' ? 30 : 44, gripY = pose === 'celebrating' ? -78 : -26;
  ctx.strokeStyle = '#1a8a7d'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10, -26); ctx.lineTo(gripX - 8, gripY + 8); ctx.stroke();
  ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(gripX - 10, gripY + 9); ctx.lineTo(gripX, gripY); ctx.stroke();
  if (pose === 'celebrating') {
    ctx.strokeStyle = '#1a8a7d'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(-34, -66); ctx.stroke();
    ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-34, -66); ctx.lineTo(-38, -78); ctx.stroke();
  } else {
    ctx.strokeStyle = '#157a6d'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-10, -22); ctx.lineTo(gripX - 22, gripY + 22); ctx.stroke();
    ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(gripX - 22, gripY + 22); ctx.lineTo(gripX - 12, gripY + 14); ctx.stroke();
  }
  ctx.restore();
  return rodTipFor(x, y, pose, rodBend, aim);
}

/** Where the rod tip ends up; main.js anchors the line here. */
export function rodTipFor(x, y, pose, rodBend = 0.15, aim = 0.55) {
  const lift = pose === 'casting' ? 46 + aim * 30 : pose === 'celebrating' ? 70 : 26 + aim * 18;
  return { x: x + 150 - rodBend * 34, y: y - 96 - lift + rodBend * 44 };
}

export function drawRod(ctx, x, y, pose, rodBend, aim, tip) {
  const grip = { x: x + 44, y: y - 26 };
  const mid = { x: (grip.x + tip.x) / 2 + 12, y: (grip.y + tip.y) / 2 - 16 + rodBend * 30 };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 14); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  const grad = ctx.createLinearGradient(grip.x, grip.y, tip.x, tip.y);
  grad.addColorStop(0, '#8a5a3a'); grad.addColorStop(1, '#3d5a73');
  ctx.strokeStyle = grad; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); ctx.stroke();
  // line guides
  ctx.fillStyle = '#cfd8dc';
  for (const tt of [0.35, 0.6, 0.82, 1]) {
    const gx = (1 - tt) * (1 - tt) * grip.x + 2 * (1 - tt) * tt * mid.x + tt * tt * tip.x;
    const gy = (1 - tt) * (1 - tt) * grip.y + 2 * (1 - tt) * tt * mid.y + tt * tt * tip.y;
    ctx.beginPath(); ctx.arc(gx, gy + 3, 3, 0, Math.PI * 2); ctx.fill();
  }
  // reel
  ctx.fillStyle = '#37415c';
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 13, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 13, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export const clampBend = (v) => clamp(v, 0, 1);
