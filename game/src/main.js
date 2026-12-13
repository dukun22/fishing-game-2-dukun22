// main.js — Sunrise Anglers: Six Waters. Game state, input, day cycle and the render loop.
import { SPOTS, spotById, isSpotUnlocked } from './spots.js';
import { SPECIES, pickSpecies, rollCatch, speciesAtSpot, rarityById } from './species.js';
import { SHOP_ITEMS, itemById, gearStats, sellValue } from './shop.js';
import { QUESTS, claimableQuests, nextQuestHint } from './quests.js';
import { Logbook, seedDemoLogbook } from './logbook.js';
import { CastController, WATER_Y, ANGLER_X, aimLabel } from './casting.js';
import { ReelFight, fightHint } from './reeling.js';
import { drawScene, drawFishShape, drawAmbientFish, drawSplashParticles, drawRipples } from './render-scene.js';
import { drawAngler, drawRod, rodTipFor } from './angler.js';
import { drawHud, drawMessageBar, drawControlsHint, panel, label, button, meterBar, tensionMeter, GOLD, INK } from './hud.js';
import { drawMenu, drawShop, drawLogbook, drawSummary, drawHelp, drawPause, drawCatchCard, drawQuestToast } from './screens.js';
import { SoundEngine } from './audio.js';
import { clamp, mulberry32, hashSeed, formatClock } from './utils.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');
const rng = mulberry32(hashSeed(`sunrise-anglers-${seed}`));
const sound = new SoundEngine();

function freshDayStats() {
  return { catches: 0, casts: 0, earned: 0, rare: 0, epic: 0, biggestKg: 0, biggestName: '',
    speciesToday: 0, speciesSet: new Set(), cleanStreak: 0, perfectReels: 0 };
}
const state = {
  screen: 'menu', // menu | play | shop | log | help | summary
  paused: false, day: 1, clockMin: 390, coins: 120,
  spotIndex: 0, unlockedSpots: ['pier'],
  ownedItems: ['rod-bamboo', 'line-twine', 'bait-bread'],
  equipped: { rod: 'rod-bamboo', line: 'line-twine', bait: 'bait-bread' },
  inventory: [], log: new Logbook(), dayStats: freshDayStats(),
  claimedQuests: [], cast: new CastController(), fight: null, hookedSpecies: null,
  holding: false, message: '', messageT: 0, lastCatch: null, catchCardT: 99,
  questToast: '', questToastT: 0, particles: [], ripples: [], buttons: [],
  mouse: { x: -99, y: -99 }, t: 0, returnScreen: 'menu',
};
Object.defineProperty(state, 'spot', { get() { return SPOTS[this.spotIndex]; } });
Object.defineProperty(state, 'gear', { get() { return gearStats(this.equipped, this.ownedItems); } });

function makeAmbient(spotId) {
  const pool = speciesAtSpot(spotId);
  const r = mulberry32(hashSeed(spotId + seed));
  return Array.from({ length: 7 }, (_, i) => ({
    species: pool[Math.floor(r() * pool.length)],
    offset: r() * 820, y: WATER_Y + 52 + r() * 86,
    size: 34 + r() * 42, speed: (i % 2 ? -1 : 1) * (14 + r() * 22),
  }));
}
let ambient = makeAmbient(state.spot.id);

function say(text, seconds = 4) { state.message = text; state.messageT = seconds; }
function splashAt(x, y, n = 16, color = '#dff6ff', power = 1) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, vx: (rng() - 0.5) * 150 * power, vy: -(50 + rng() * 130 * power),
      r: 1.6 + rng() * 3, life: 0.7 + rng() * 0.5, color,
    });
  }
  state.ripples.push({ x, y: y + 4, born: state.t });
}
function checkQuests() {
  for (const q of claimableQuests(state.dayStats, state.claimedQuests)) {
    state.claimedQuests.push(q.id);
    state.coins += q.reward;
    state.questToast = `${q.title}  +${q.reward} coins`;
    state.questToastT = 4;
    sound.questChime();
  }
}
function advanceClock(minutes) {
  state.clockMin += minutes;
  if (state.clockMin >= 1140 && state.screen === 'play') {
    state.clockMin = 1140;
    state.screen = 'summary';
    say('Sundown. The keeper lights the lantern and closes the gate.');
  }
}

// ---------- actions ----------
function startFishing() {
  state.screen = 'play';
  state.cast.reset();
  ambient = makeAmbient(state.spot.id);
  say(`${state.spot.name} — ${state.spot.tagline} Hold SPACE to charge a cast.`, 5);
}
function selectSpot(i) {
  const spot = SPOTS[i];
  if (!isSpotUnlocked(spot, state.unlockedSpots)) {
    if (state.coins >= spot.unlockCoins) {
      state.coins -= spot.unlockCoins;
      state.unlockedSpots.push(spot.id);
      state.spotIndex = i;
      sound.buyChime();
      say(`Unlocked ${spot.name}! ${spot.keeper} nods approvingly.`);
    } else say(`${spot.name} needs ${spot.unlockCoins} coins to unlock.`);
    return;
  }
  state.spotIndex = i;
  ambient = makeAmbient(spot.id);
  sound.click();
}
function pressAction() {
  sound.ensure(); sound.startAmbience();
  if (state.screen !== 'play' || state.paused) return;
  const c = state.cast;
  if (c.phase === 'idle') { c.startPower(); state.holding = true; }
  else if (c.phase === 'bite') hookFish();
  else if (c.phase === 'reeling') state.holding = true;
}
function releaseAction() {
  if (state.screen !== 'play' || state.paused) { state.holding = false; return; }
  const c = state.cast;
  if (c.phase === 'power') {
    const { distanceM, perfect } = c.release(state.gear.power);
    state.dayStats.casts++;
    sound.castWhoosh();
    say(perfect ? `Perfect cast — ${distanceM} m! The water barely ripples.` : `Cast away — ${distanceM} m out. Watch the bobber…`, 3);
    c.perfectCast = perfect;
    advanceClock(6);
  }
  state.holding = false;
}
function hookFish() {
  const c = state.cast;
  if (!c.hook()) return;
  const species = pickSpecies(state.spot.id, rng, state.gear.rareBonus);
  const record = rollCatch(species, rng);
  state.hookedSpecies = species;
  state.fight = new ReelFight(species, record, state.gear, rng);
  state.holding = false;
  sound.splash(true);
  splashAt(c.bobber.x, WATER_Y + 18, 26, '#ffffff', 1.4);
  say(`Hooked something ${rarityById(species.rarity).label.toLowerCase()}… hold to reel, ease off on surges!`, 4);
}
function landFish() {
  const fight = state.fight, record = fight.catchRecord;
  const entry = state.log.add(record, state.spot.name, state.day, formatClock(state.clockMin));
  state.inventory.push(record);
  state.lastCatch = record; state.catchCardT = 0;
  const d = state.dayStats;
  d.catches++;
  if (['rare', 'epic', 'legendary'].includes(record.rarity)) d.rare++;
  if (['epic', 'legendary'].includes(record.rarity)) d.epic++;
  if (record.weightKg > d.biggestKg) { d.biggestKg = record.weightKg; d.biggestName = record.name; }
  d.speciesSet.add(record.speciesId); d.speciesToday = d.speciesSet.size;
  d.cleanStreak++;
  if (fight.perfect) d.perfectReels++;
  sound.catchFanfare(record.rarity);
  splashAt(430, WATER_Y + 16, 30, '#ffe9a8', 1.5);
  say(`Catch #${entry.number} counted: ${record.name}, ${record.weightKg} kg — into the basket! ${nextQuestHint(d, state.claimedQuests)}`, 5);
  state.fight = null; state.hookedSpecies = null;
  state.cast.reset();
  advanceClock(10);
  checkQuests();
}
function loseFish(reason) {
  const d = state.dayStats;
  d.cleanStreak = 0;
  if (reason === 'snapped') { sound.snap(); say('The line snapped! A stronger line would have held…', 4); }
  else say('It shook the hook and vanished into the deep…', 4);
  state.fight = null; state.hookedSpecies = null;
  state.cast.reset(); state.holding = false;
  advanceClock(8);
}
function sellBasket() {
  if (!state.inventory.length) return;
  const total = state.inventory.reduce((s, c) => s + sellValue(c, state.gear.priceBonus), 0);
  const n = state.inventory.length;
  state.coins += total;
  state.dayStats.earned += total;
  state.inventory = [];
  sound.buyChime();
  say(`Sold ${n} fish to Nia for ${total} coins.`, 4);
  checkQuests();
}
function buyOrEquip(item) {
  if (!state.ownedItems.includes(item.id)) {
    if (state.coins < item.price) { say(`Not enough coins for ${item.name}.`); return; }
    state.coins -= item.price;
    state.ownedItems.push(item.id);
    sound.buyChime();
    say(`Bought ${item.name}!`);
  }
  if (item.category !== 'charm') state.equipped[item.category] = item.id;
}
function nextDay() {
  state.day++;
  state.clockMin = 390;
  state.dayStats = freshDayStats();
  state.claimedQuests = [];
  state.screen = 'menu';
  say(`Day ${state.day} dawns over the Six Waters.`);
}
function handleButton(id) {
  sound.ensure();
  if (id.startsWith('spot:')) { selectSpot(Number(id.slice(5))); return; }
  if (id.startsWith('unlock:')) { selectSpot(Number(id.slice(7))); return; }
  if (id.startsWith('buy:') || id.startsWith('equip:')) { buyOrEquip(itemById(id.split(':')[1])); return; }
  switch (id) {
    case 'play': sound.click(); startFishing(); break;
    case 'shop': state.returnScreen = state.screen; state.screen = 'shop'; sound.click(); break;
    case 'log': state.returnScreen = state.screen; state.screen = 'log'; sound.click(); break;
    case 'help': state.returnScreen = state.screen; state.screen = 'help'; sound.click(); break;
    case 'back-menu': state.screen = state.returnScreen === 'play' ? 'play' : 'menu'; state.paused = false; sound.click(); break;
    case 'sell-all': sellBasket(); break;
    case 'resume': state.paused = false; break;
    case 'next-day': nextDay(); break;
  }
}

// ---------- update ----------
function update(dt) {
  state.t += dt;
  if (state.messageT > 0) { state.messageT -= dt; if (state.messageT <= 0) state.message = ''; }
  if (state.questToastT > 0) { state.questToastT -= dt; if (state.questToastT <= 0) state.questToast = ''; }
  state.catchCardT += dt;
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt * 1.1;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  state.ripples = state.ripples.filter((r) => state.t - r.born < 1.7);
  if (state.screen !== 'play' || state.paused) return;
  if (rng() < dt * 0.03) sound.gullCry();
  advanceClock(dt * 1.1); // a gentle day: ~11 minutes of fishing
  const c = state.cast;
  if (c.phase === 'power') c.updatePower(dt);
  else if (c.phase === 'flying') {
    if (c.updateFlight(dt)) {
      sound.splash(false);
      splashAt(c.bobber.x, c.bobber.y, 14);
      c.scheduleBite(rng, state.gear.biteRate, c.perfectCast);
    }
  } else if (c.phase === 'waiting') {
    if (rng() < dt * 0.35) state.ripples.push({ x: c.bobber.x + (rng() - 0.5) * 60, y: c.bobber.y + 4, born: state.t });
    if (c.updateWaiting(dt, rng) === 'bite') {
      sound.bitePlip();
      splashAt(c.bobber.x, c.bobber.y, 20, '#ffffff', 1.2);
      say('BITE! Press SPACE / click NOW to hook it!', 1.4);
    }
  } else if (c.phase === 'bite') {
    if (c.updateBite(dt) === 'escaped') say('Too slow — it took the bait and left…', 3.5);
  } else if (c.phase === 'reeling' && state.fight) {
    const result = state.fight.update(dt, state.holding);
    if (state.holding && rng() < dt * 9) sound.reelClick();
    if (state.fight.danger && rng() < dt * 4) sound.lineStrain();
    if (state.fight.leapT > 0.55) splashAt(state.fight.fishPosition(c.bobber.x, WATER_Y, state.t).x, WATER_Y + 14, 10, '#ffffff', 1.1);
    if (result === 'landed') landFish();
    else if (result) loseFish(result);
  }
}

// ---------- render ----------
function drawPlay(ctx2) {
  const t = state.t, c = state.cast;
  drawAmbientFish(ctx2, ambient, t);
  const pose = state.catchCardT < 2.2 ? 'celebrating'
    : c.phase === 'power' || c.phase === 'flying' ? 'casting'
    : c.phase === 'reeling' ? 'reeling' : 'waiting';
  const bend = c.phase === 'reeling' && state.fight ? clamp(state.fight.tensionRatio, 0.1, 1)
    : c.phase === 'power' ? 0.25 + c.power * 0.5 : 0.14;
  const anglerY = WATER_Y - 74;
  const tip = rodTipFor(ANGLER_X, anglerY, pose, bend, c.aim);
  drawAngler(ctx2, ANGLER_X, anglerY, pose, t, bend, c.aim);
  drawRod(ctx2, ANGLER_X, anglerY, pose, bend, c.aim, tip);
  // line + bobber + hooked fish
  if (c.phase !== 'idle') {
    let endX = c.bobber.x, endY = c.bobber.y + c.bobberBob(t);
    if (c.phase === 'reeling' && state.fight) {
      const fp = state.fight.fishPosition(c.bobber.x, WATER_Y, t);
      endX = fp.x - 54; endY = fp.y - 4; // the line ends at the hooked fish's mouth
      ctx2.save();
      ctx2.translate(fp.x, fp.y); ctx2.rotate(fp.angle);
      drawFishShape(ctx2, 0, 0, clamp(46 + state.fight.catchRecord.lengthCm * 0.75, 56, 168), state.hookedSpecies, true, t * 1.7);
      ctx2.restore();
      if (fp.leaping) splashAt(fp.x, WATER_Y + 16, 1, '#ffffff', 0.7);
    }
    ctx2.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx2.lineWidth = 1.6;
    ctx2.beginPath(); ctx2.moveTo(tip.x, tip.y);
    const sag = c.phase === 'reeling' ? 6 : 46;
    ctx2.quadraticCurveTo((tip.x + endX) / 2, Math.max(tip.y, endY) + sag, endX, endY);
    ctx2.stroke();
    if (c.phase === 'waiting' || c.phase === 'bite' || c.phase === 'flying') {
      // red-and-white bobber
      ctx2.save(); ctx2.translate(endX, endY);
      ctx2.fillStyle = '#e63946';
      ctx2.beginPath(); ctx2.arc(0, 0, 8, Math.PI, Math.PI * 2); ctx2.fill();
      ctx2.fillStyle = '#ffffff';
      ctx2.beginPath(); ctx2.arc(0, 0, 8, 0, Math.PI); ctx2.fill();
      ctx2.strokeStyle = '#37415c'; ctx2.lineWidth = 2;
      ctx2.beginPath(); ctx2.moveTo(0, -8); ctx2.lineTo(0, -17); ctx2.stroke();
      ctx2.fillStyle = '#ffd166'; ctx2.beginPath(); ctx2.arc(0, -18, 3, 0, Math.PI * 2); ctx2.fill();
      ctx2.restore();
      if (c.phase === 'bite') {
        label(ctx2, '!', endX, endY - 46 + Math.sin(t * 14) * 4, 44, '#ffd166', 'center', '900');
      }
    }
  }
  drawRipples(ctx2, state.ripples, t);
  drawSplashParticles(ctx2, state.particles);
  // phase panels
  if (c.phase === 'idle') {
    panel(ctx2, 470, 386, 560, 38, 'rgba(10,34,48,0.85)');
    label(ctx2, `Aim: ${aimLabel(c.aim)} — hold SPACE to charge your cast at ${state.spot.name}`, 750, 405, 16, INK, 'center', '700');
    // aim marker on the water
    const ax = 470 + c.aim * 680;
    ctx2.strokeStyle = 'rgba(255,209,102,0.9)'; ctx2.lineWidth = 2.4;
    ctx2.beginPath(); ctx2.ellipse(ax, WATER_Y + 34 + c.aim * 40, 30, 9, 0, 0, Math.PI * 2); ctx2.stroke();
    label(ctx2, 'cast target', ax, WATER_Y + 62 + c.aim * 40, 12, GOLD, 'center', '700');
  }
  if (c.phase === 'power') {
    panel(ctx2, 470, 372, 560, 52, 'rgba(10,34,48,0.88)');
    label(ctx2, 'CAST POWER — release in the gold zone!', 750, 388, 15, GOLD, 'center', '800');
    meterBar(ctx2, 500, 400, 500, 16, c.power, c.power > 0.86 && c.power < 0.97 ? '#ffd166' : '#4cc9f0');
    ctx2.fillStyle = 'rgba(255,209,102,0.5)';
    ctx2.fillRect(500 + 500 * 0.86, 400, 500 * 0.11, 16);
  }
  if (c.phase === 'reeling' && state.fight) {
    const f = state.fight;
    panel(ctx2, 420, 356, 720, 68, 'rgba(10,34,48,0.9)');
    label(ctx2, `Reeling in a ${rarityById(state.hookedSpecies.rarity).label} fish — ${f.distance.toFixed(1)} m to go`, 780, 374, 16, INK, 'center', '800');
    label(ctx2, 'TENSION', 452, 404, 12, GOLD, 'left', '800');
    tensionMeter(ctx2, 540, 396, 380, 17, f.tensionRatio);
    label(ctx2, fightHint(f), 1090, 404, 14.5, f.danger ? '#ff8fa3' : '#a8e6cf', 'right', '800');
    meterBar(ctx2, 540, 416, 380, 7, f.progress, '#7fd4a8');
  }
  if (state.catchCardT < 3.4 && state.lastCatch) drawCatchCard(ctx2, state, t);
}

function render() {
  state.buttons = [];
  drawScene(ctx, state.spot, state.clockMin, state.t);
  if (state.screen === 'menu') {
    drawAmbientFish(ctx, ambient, state.t);
    drawAngler(ctx, ANGLER_X, WATER_Y - 74, 'waiting', state.t, 0.14, 0.55);
    drawRod(ctx, ANGLER_X, WATER_Y - 74, 'waiting', 0.14, 0.55, rodTipFor(ANGLER_X, WATER_Y - 74, 'waiting', 0.14, 0.55));
    drawMenu(ctx, state, state.t);
  } else if (state.screen === 'play') {
    drawPlay(ctx);
    drawHud(ctx, state);
    drawQuestToast(ctx, state);
    drawMessageBar(ctx, state);
    drawControlsHint(ctx, 'SPACE hold/release cast & reel · A/D aim · 1–6 spot · B shop · L logbook · P pause · N mute · Esc menu');
    if (state.paused) drawPause(ctx, state);
  } else if (state.screen === 'shop') {
    drawShop(ctx, state, state.t);
    drawMessageBar(ctx, state);
  } else if (state.screen === 'log') {
    drawLogbook(ctx, state, state.t);
  } else if (state.screen === 'help') {
    drawHelp(ctx, state);
  } else if (state.screen === 'summary') {
    drawSummary(ctx, state, state.t);
  }
}

// ---------- input ----------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1280,
    y: (event.clientY - rect.top) / rect.height * 480,
  };
}
canvas.addEventListener('pointermove', (e) => {
  state.mouse = canvasPos(e);
  if (state.screen === 'play' && state.cast.phase === 'idle') {
    state.cast.aim = clamp((state.mouse.x - 470) / 680, 0, 1);
  }
});
canvas.addEventListener('pointerdown', (e) => {
  state.mouse = canvasPos(e);
  sound.ensure(); sound.startAmbience();
  const hit = [...state.buttons].reverse().find((b) =>
    state.mouse.x >= b.x && state.mouse.x <= b.x + b.w && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h);
  if (hit) { handleButton(hit.id); return; }
  pressAction();
});
window.addEventListener('pointerup', () => releaseAction());
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  sound.ensure();
  if (key === ' ' || key === 'enter') {
    e.preventDefault();
    if (state.screen === 'menu' && key === 'enter') startFishing();
    else pressAction();
  }
  else if (key === 'a' || key === 'arrowleft') state.cast.aim = clamp(state.cast.aim - 0.08, 0, 1);
  else if (key === 'd' || key === 'arrowright') state.cast.aim = clamp(state.cast.aim + 0.08, 0, 1);
  else if (key >= '1' && key <= '6') selectSpot(Number(key) - 1);
  else if (key === 'b') handleButton('shop');
  else if (key === 'l') handleButton('log');
  else if (key === 'h') handleButton('help');
  else if (key === 'p' && state.screen === 'play') state.paused = !state.paused;
  else if (key === 'n') say(sound.toggleMute() ? 'Sound off.' : 'Sound on.');
  else if (key === 'escape') { state.screen = 'menu'; state.paused = false; }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') releaseAction();
});

// ---------- deterministic screenshot scenes ----------
function setupShot(name) {
  state.coins = 2840; state.day = 3; state.clockMin = 430;
  state.unlockedSpots = SPOTS.map((s) => s.id);
  state.ownedItems = SHOP_ITEMS.map((i) => i.id);
  state.equipped = { rod: 'rod-carbon', line: 'line-braid', bait: 'bait-glow' };
  state.log = seedDemoLogbook();
  state.inventory = state.log.recent(5).map((e) => ({ ...e }));
  state.dayStats.catches = 7; state.dayStats.casts = 11; state.dayStats.earned = 1240;
  state.dayStats.biggestKg = 8.2; state.dayStats.biggestName = 'Emperor Koi';
  state.dayStats.speciesToday = 6; state.dayStats.rare = 2; state.dayStats.epic = 1;
  state.t = 4.2;
  if (name === 'play') {
    state.screen = 'play'; state.spotIndex = 0; state.clockMin = 405;
    ambient = makeAmbient('pier');
    const c = state.cast;
    c.phase = 'reeling'; c.bobber = { x: 930, y: WATER_Y + 30 }; c.aim = 0.8;
    const species = SPECIES.find((s) => s.id === 'golden-mackerel');
    state.hookedSpecies = species;
    state.fight = new ReelFight(species,
      { speciesId: species.id, name: species.name, rarity: species.rarity, lengthCm: 63.5, weightKg: 3.4, price: 969, trophy: true },
      state.gear, mulberry32(7));
    state.fight.startDistance = 26; state.fight.distance = 13;
    state.fight.tension = 96; state.fight.leapT = 0.34; state.fight.surging = 0.8;
    state.lastCatch = { speciesId: 'dawn-bass', name: 'Dawn Chorus Bass', rarity: 'uncommon', lengthCm: 52, weightKg: 1.9, price: 116 };
    state.catchCardT = 99;
    say('Hooked a rare Golden Mackerel — keep the needle in the green!', 99);
    state.questToast = 'Rare Find  +180 coins'; state.questToastT = 99;
    for (let i = 0; i < 22; i++) splashAt(640 + rng() * 90, WATER_Y + 16, 1, '#ffffff', 1.2);
    state.particles.forEach((p) => { p.y -= rng() * 46; p.life = 0.9; });
  } else if (name === 'menu') {
    state.screen = 'menu'; state.spotIndex = 3; state.clockMin = 560;
    ambient = makeAmbient(state.spot.id);
  } else if (name === 'shop') {
    state.screen = 'shop'; state.spotIndex = 1; state.clockMin = 600;
    state.ownedItems = ['rod-bamboo', 'rod-fibreglass', 'rod-carbon', 'line-twine', 'line-nylon', 'line-braid',
      'bait-bread', 'bait-worm', 'bait-shrimp', 'bait-glow', 'charm-shell'];
    state.inventory = [2, 3, 4, 5, 6].map((i) => ({ ...state.log.entries[i] }));
    say('Nia: "Fine basket! Sell it, then mind your line."', 99);
  } else if (name === 'log') {
    state.screen = 'log'; state.spotIndex = 2; state.clockMin = 700;
  } else if (name === 'summary') {
    state.screen = 'summary'; state.clockMin = 1140;
  }
}

if (shot) {
  setupShot(shot);
  render();
  document.title = `shot:${shot} ready`;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
export { state, setupShot };
