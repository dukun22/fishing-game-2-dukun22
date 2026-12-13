// reeling.js — the fight: hold to reel, ease off when the fish surges, mind the tension.
import { clamp } from './utils.js';

export class ReelFight {
  /**
   * species.fight scales stamina and surge strength; gear sets tension headroom,
   * reel speed (power) and how forgiving the green zone is (control).
   */
  constructor(species, catchRecord, gear, rng) {
    this.species = species; this.catchRecord = catchRecord; this.gear = gear; this.rng = rng;
    this.distance = 26 + species.fight * 9 + rng() * 8; // metres of line out
    this.startDistance = this.distance;
    this.tension = 34; this.stamina = 0.55 + species.fight * 0.22;
    this.surgeT = 1 + rng() * 1.6; this.surging = 0; this.strainT = 0;
    this.time = 0; this.inGreenTime = 0; this.maxTensionSeen = 0;
    this.fishAngle = rng() * Math.PI * 2; this.leapT = 0;
  }
  get progress() { return clamp(1 - this.distance / this.startDistance, 0, 1); }
  get tensionRatio() { return this.tension / this.gear.tensionMax; }
  get inGreenZone() { return this.tensionRatio > 0.28 && this.tensionRatio < 0.78; }
  get danger() { return this.tensionRatio > 0.88; }

  /** Returns 'landed' | 'snapped' | 'escaped' | null. reeling = player holding. */
  update(dt, reeling) {
    this.time += dt;
    this.surgeT -= dt;
    if (this.surgeT <= 0 && this.surging <= 0) {
      this.surging = 0.7 + this.rng() * 0.9;
      this.surgeT = 1.6 + this.rng() * 2.2;
      if (this.species.fight > 2.4 && this.rng() < 0.5) this.leapT = 0.65;
    }
    if (this.surging > 0) this.surging -= dt;
    if (this.leapT > 0) this.leapT -= dt;
    const surge = this.surging > 0 ? this.species.fight * 16 : this.species.fight * 4.5;
    const tired = this.stamina < 0.25 ? 0.45 : 1;
    if (reeling) {
      const pull = 7.5 * this.gear.power * (this.inGreenZone ? 1.35 : 1);
      this.distance -= pull * dt * tired * (this.surging > 0 ? 0.35 : 1);
      this.tension += (surge * 2.1 + 14) * dt / this.gear.control;
      this.stamina -= dt * 0.055 * this.gear.power;
    } else {
      this.distance += (this.surging > 0 ? this.species.fight * 2.6 : 0.7) * dt;
      this.tension -= 46 * dt;
      this.stamina -= dt * 0.012;
    }
    this.distance = clamp(this.distance, 0, this.startDistance * 1.25);
    this.tension = clamp(this.tension, 4, this.gear.tensionMax * 1.25);
    this.stamina = clamp(this.stamina, 0, 1.4);
    if (this.inGreenZone && reeling) this.inGreenTime += dt;
    this.maxTensionSeen = Math.max(this.maxTensionSeen, this.tensionRatio);
    if (this.tensionRatio >= 1) {
      this.strainT += dt;
      if (this.strainT > 0.55 + this.gear.snapGuard * 0.5) return 'snapped';
    } else this.strainT = Math.max(0, this.strainT - dt * 2);
    if (this.distance >= this.startDistance * 1.24 && this.time > 6) return 'escaped';
    if (this.distance <= 0.4) return 'landed';
    if (this.time > 75) return 'escaped';
    return null;
  }
  get perfect() { return this.maxTensionSeen < 0.85 && this.inGreenTime > this.time * 0.45; }
  fishPosition(bobberX, waterY, t) {
    const x = bobberX - this.progress * (bobberX - 430);
    const leap = this.leapT > 0 ? Math.sin((0.65 - this.leapT) / 0.65 * Math.PI) * 95 : 0;
    const y = waterY + 34 + Math.sin(t * 3.1 + this.fishAngle) * 12 - leap;
    return { x, y, leaping: this.leapT > 0, angle: leap > 4 ? -0.5 : Math.sin(t * 5) * 0.18 };
  }
}
export function fightHint(fight) {
  if (fight.danger) return 'TENSION! Let go of the reel!';
  if (fight.surging > 0) return 'It surges — ease off!';
  if (fight.inGreenZone) return 'Perfect tension — keep reeling!';
  if (fight.stamina < 0.25) return 'It is tiring — reel it in!';
  return 'Hold SPACE / mouse to reel';
}
