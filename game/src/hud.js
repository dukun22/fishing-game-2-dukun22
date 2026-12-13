// hud.js — panels, buttons, bars and the always-on heads-up display.
import { clamp, formatClock, formatCoins, roundRectPath } from './utils.js';
import { itemById, shortItemName } from './shop.js';

export const INK = '#f4f1de';
export const PANEL = 'rgba(13,38,52,0.88)';
export const GOLD = '#ffd166';

export function panel(ctx, x, y, w, h, fill = PANEL, stroke = 'rgba(255,209,102,0.5)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}
export function label(ctx, text, x, y, size = 16, color = INK, align = 'left', weight = '600') {
  ctx.save();
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(text, x + 1, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
export function titleText(ctx, text, x, y, size = 44, color = '#fff7e0', align = 'center') {
  ctx.save();
  ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(60,30,10,0.65)';
  ctx.fillText(text, x + 3, y + 4);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
/** Registers a clickable button on state.buttons and draws it. */
export function button(ctx, state, id, x, y, w, h, text, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  state.buttons.push({ id, x, y, w, h });
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = opts.disabled ? 'rgba(90,100,110,0.85)' : opts.primary ? (hover ? '#f2b705' : '#e8a33d') : (hover ? 'rgba(38,84,104,0.95)' : 'rgba(22,58,76,0.92)');
  ctx.fill();
  ctx.strokeStyle = opts.selected ? GOLD : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = opts.selected ? 2.6 : 1.4; ctx.stroke();
  ctx.restore();
  label(ctx, text, x + w / 2, y + h / 2 + 1, opts.size ?? 16, opts.disabled ? '#c8ccd0' : opts.primary ? '#3a2a08' : INK, 'center', '700');
  return hover;
}
export function meterBar(ctx, x, y, w, h, ratio, fill, back = 'rgba(0,0,0,0.45)') {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back; ctx.fill();
  const fw = clamp(ratio, 0, 1) * w;
  if (fw > 2) {
    roundRectPath(ctx, x, y, fw, h, h / 2);
    ctx.fillStyle = fill; ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.2;
  roundRectPath(ctx, x, y, w, h, h / 2); ctx.stroke();
  ctx.restore();
}
/** Tension meter with the green sweet-spot marked. */
export function tensionMeter(ctx, x, y, w, h, ratio) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
  ctx.fillStyle = 'rgba(80,200,120,0.55)';
  ctx.fillRect(x + w * 0.28, y + 2, w * 0.5, h - 4);
  ctx.fillStyle = 'rgba(230,57,70,0.65)';
  ctx.fillRect(x + w * 0.88, y + 2, w * 0.12 - 2, h - 4);
  const needleX = x + clamp(ratio, 0, 1) * w;
  ctx.fillStyle = ratio > 0.88 ? '#ff4757' : '#ffffff';
  ctx.beginPath();
  ctx.moveTo(needleX, y - 5); ctx.lineTo(needleX - 6, y - 14); ctx.lineTo(needleX + 6, y - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(needleX - 2, y, 4, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4;
  roundRectPath(ctx, x, y, w, h, h / 2); ctx.stroke();
  ctx.restore();
}
function coinIcon(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#f2b705'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5f00'; ctx.font = '800 10px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('c', x, y + 0.5);
  ctx.restore();
}
function fishIcon(ctx, x, y, color = '#8fd0e8') {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-19, -7); ctx.lineTo(-19, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14202b'; ctx.beginPath(); ctx.arc(7, -2, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
/** Top bar: day, clock, spot, coins, counted catches, basket, gear. */
export function drawHud(ctx, state) {
  panel(ctx, 12, 10, 1256, 52, 'rgba(10,34,48,0.82)');
  label(ctx, `Day ${state.day}`, 28, 36, 19, GOLD, 'left', '800');
  label(ctx, formatClock(state.clockMin), 108, 36, 19, INK, 'left', '800');
  // day progress sun arc
  meterBar(ctx, 180, 30, 110, 11, clamp((state.clockMin - 360) / 780, 0, 1), '#ffb454');
  label(ctx, state.spot.name, 308, 36, 18, '#a8e6cf', 'left', '800');
  coinIcon(ctx, 586, 36);
  label(ctx, formatCoins(state.coins), 604, 36, 17, GOLD, 'left', '800');
  fishIcon(ctx, 756, 36);
  label(ctx, `Caught ${state.log.totalCatches} (today ${state.dayStats.catches})`, 782, 36, 15, INK, 'left', '700');
  label(ctx, `Basket ${state.inventory.length}`, 972, 36, 15, '#ffc2d4', 'left', '700');
  const rod = shortItemName(itemById(state.equipped.rod));
  const bait = shortItemName(itemById(state.equipped.bait));
  label(ctx, `${rod} · ${bait}`, 1252, 36, 14, '#cfe8f5', 'right', '600');
}
export function drawMessageBar(ctx, state) {
  if (!state.message) return;
  panel(ctx, 290, 428, 700, 40, 'rgba(10,34,48,0.85)');
  label(ctx, state.message, 640, 448, 17, INK, 'center', '700');
}
export function drawControlsHint(ctx, text) {
  label(ctx, text, 640, 470, 13.5, 'rgba(255,255,255,0.92)', 'center', '600');
}
