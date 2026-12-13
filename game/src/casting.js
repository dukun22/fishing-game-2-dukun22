// casting.js — aim, power meter and the bobber's flight, float and bite timing.
import { clamp, easeOutCubic } from './utils.js';

export const WATER_Y = 318;
export const ANGLER_X = 268;
export const ROD_TIP = { x: 348, y: 196 };

export class CastController {
  constructor() { this.reset(); }
  reset() {
    this.phase = 'idle'; // idle | power | flying | waiting | bite
    this.power = 0; this.powerDir = 1; this.aim = 0.55; // 0 near .. 1 far
    this.bobber = { x: ROD_TIP.x, y: ROD_TIP.y };
    this.from = { ...ROD_TIP }; this.to = { x: 700, y: WATER_Y };
    this.flightT = 0; this.waitT = 0; this.biteWindow = 0; this.nibbles = 0;
  }
  startPower() { if (this.phase === 'idle') { this.phase = 'power'; this.power = 0; this.powerDir = 1; } }
  updatePower(dt) {
    this.power += this.powerDir * dt * 1.15;
    if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
    if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
  }
  /** Release: distance mixes aim and power; rod power stretches the far cast. */
  release(rodPower) {
    const reach = clamp(0.25 + this.aim * 0.45 + this.power * 0.45, 0, 1.15);
    const dist = 260 + reach * 560 * Math.min(rodPower, 1.6);
    this.from = { ...ROD_TIP };
    this.to = { x: clamp(ANGLER_X + dist, 430, 1210), y: WATER_Y + 14 + this.aim * 46 };
    this.flightT = 0; this.phase = 'flying';
    return { distanceM: Math.round(dist / 18), perfect: this.power > 0.86 && this.power < 0.97 };
  }
  updateFlight(dt) {
    this.flightT += dt / 0.85;
    const t = clamp(this.flightT, 0, 1);
    this.bobber.x = this.from.x + (this.to.x - this.from.x) * easeOutCubic(t);
    const arc = Math.sin(t * Math.PI) * (120 + this.power * 90);
    this.bobber.y = this.from.y + (this.to.y - this.from.y) * t - arc;
    if (this.flightT >= 1) { this.phase = 'waiting'; this.bobber = { ...this.to }; return true; }
    return false;
  }
  /** Schedule the bite: better bait and a far cast shorten the wait. */
  scheduleBite(rng, biteRate, perfectCast) {
    const base = 2.2 + rng() * 4.5;
    this.waitT = base / biteRate * (perfectCast ? 0.65 : 1);
    this.nibbles = 0;
  }
  updateWaiting(dt, rng) {
    this.waitT -= dt;
    if (rng() < dt * 0.5 && this.waitT > 0.6) this.nibbles++; // false nibble ripples
    if (this.waitT <= 0) { this.phase = 'bite'; this.biteWindow = 1.15; return 'bite'; }
    return null;
  }
  updateBite(dt) {
    this.biteWindow -= dt;
    if (this.biteWindow <= 0) { this.phase = 'idle'; return 'escaped'; }
    return null;
  }
  hook() { const ok = this.phase === 'bite'; if (ok) this.phase = 'reeling'; return ok; }
  bobberBob(t) {
    if (this.phase === 'bite') return Math.sin(t * 26) * 5 - 4;
    if (this.phase === 'waiting') return Math.sin(t * 2.4 + this.bobber.x) * 2.2;
    return 0;
  }
}
export function aimLabel(aim) {
  if (aim < 0.25) return 'close to the dock';
  if (aim < 0.55) return 'mid-water';
  if (aim < 0.82) return 'far water';
  return 'the deep edge';
}
export function castQualityLabel(power) {
  if (power > 0.86 && power < 0.97) return 'Perfect cast!';
  if (power >= 0.97) return 'Overpowered!';
  if (power > 0.6) return 'Strong cast';
  if (power > 0.3) return 'Gentle cast';
  return 'Short cast';
}
