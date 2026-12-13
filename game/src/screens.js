// screens.js — title/menu with spot cards, market shop, logbook, day summary, help, pause.
import { SPOTS, isSpotUnlocked, shortKeeperName } from './spots.js';
import { SPECIES, rarityById, speciesAtSpot } from './species.js';
import { SHOP_ITEMS, CATEGORY_LABELS, itemById, sellValue } from './shop.js';
import { QUESTS, questProgress } from './quests.js';
import { panel, label, titleText, button, meterBar, GOLD, INK } from './hud.js';
import { drawFishShape } from './render-scene.js';
import { formatCoins, formatClock, truncate } from './utils.js';

export function drawMenu(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,26,40,0.34)';
  ctx.fillRect(0, 0, 1280, 480);
  titleText(ctx, 'Sunrise Anglers', 640, 52, 58);
  label(ctx, '— SIX WATERS · 30 SPECIES · ONE GOLDEN ROD —', 640, 92, 16, GOLD, 'center', '800');
  label(ctx, `${formatCoins(state.coins)}   ·   Day ${state.day}   ·   ${state.log.totalCatches} catches counted   ·   ${state.log.speciesCount()}/${SPECIES.length} species in the logbook`, 640, 118, 16, INK, 'center', '700');
  // six spot cards
  SPOTS.forEach((spot, i) => {
    const x = 42 + i * 202, y = 142, w = 188, h = 196;
    const unlocked = isSpotUnlocked(spot, state.unlockedSpots);
    const selected = state.spotIndex === i;
    panel(ctx, x, y, w, h, selected ? 'rgba(24,70,84,0.94)' : 'rgba(10,34,48,0.88)', selected ? GOLD : 'rgba(255,255,255,0.3)');
    // mini scene strip
    const g = ctx.createLinearGradient(0, y + 10, 0, y + 74);
    g.addColorStop(0, spot.sky[1]); g.addColorStop(0.62, spot.sky[0]); g.addColorStop(0.63, spot.water[0]); g.addColorStop(1, spot.water[2]);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 10, y + 10, w - 20, 64, 8); ctx.clip();
    ctx.fillStyle = g; ctx.fillRect(x + 10, y + 10, w - 20, 64);
    ctx.fillStyle = spot.hill;
    ctx.beginPath(); ctx.moveTo(x + 10, y + 50);
    ctx.quadraticCurveTo(x + w / 2, y + 22, x + w - 10, y + 50);
    ctx.lineTo(x + w - 10, y + 58); ctx.lineTo(x + 10, y + 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = spot.scenery === 'reef' ? '#f6f1d8' : '#ffd166';
    ctx.beginPath(); ctx.arc(x + w - 44, y + 28, 11, 0, Math.PI * 2); ctx.fill();
    const preview = speciesAtSpot(spot.id).slice(-1)[0];
    if (preview) drawFishShape(ctx, x + w / 2, y + 62, 52, preview, false, t + i, unlocked ? 0.95 : 0.35);
    ctx.restore();
    label(ctx, spot.name, x + w / 2, y + 92, 16.5, selected ? GOLD : INK, 'center', '800');
    label(ctx, `${speciesAtSpot(spot.id).length} species · keeper ${shortKeeperName(spot)}`, x + w / 2, y + 114, 12, '#bcd8e8', 'center', '600');
    if (unlocked) {
      button(ctx, state, `spot:${i}`, x + 24, y + 132, w - 48, 38, selected ? '▶ Fishing here' : 'Fish here', { primary: selected, size: 15 });
      label(ctx, `press ${i + 1}`, x + w / 2, y + 184, 11.5, 'rgba(255,255,255,0.65)', 'center');
    } else {
      const afford = state.coins >= spot.unlockCoins;
      button(ctx, state, `unlock:${i}`, x + 24, y + 132, w - 48, 38, `Unlock · ${spot.unlockCoins}c`, { disabled: !afford, size: 15 });
      label(ctx, afford ? 'click to unlock this water' : `needs ${spot.unlockCoins} coins`, x + w / 2, y + 184, 11.5, 'rgba(255,255,255,0.65)', 'center');
    }
  });
  const spot = SPOTS[state.spotIndex];
  panel(ctx, 190, 352, 900, 46, 'rgba(10,34,48,0.85)');
  label(ctx, spot.keeperLine, 640, 375, 16, '#ffe5b4', 'center', '600');
  button(ctx, state, 'play', 330, 410, 190, 46, '🎣 Start fishing', { primary: true, size: 18 });
  button(ctx, state, 'shop', 535, 410, 150, 46, 'Market shop', { size: 16 });
  button(ctx, state, 'log', 700, 410, 150, 46, 'Logbook', { size: 16 });
  button(ctx, state, 'help', 865, 410, 120, 46, 'How to play', { size: 15 });
}

export function drawShop(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,26,40,0.55)';
  ctx.fillRect(0, 0, 1280, 480);
  panel(ctx, 46, 14, 1188, 452);
  titleText(ctx, "Nia's Market Stall", 84, 46, 32, '#fff7e0', 'left');
  label(ctx, 'Sell your basket, then upgrade rod, line and bait — every stat is real.', 84, 76, 15, '#bcd8e8');
  label(ctx, formatCoins(state.coins), 1196, 46, 22, GOLD, 'right', '800');
  const basketValue = state.inventory.reduce((s, c) => s + sellValue(c, state.gear.priceBonus), 0);
  button(ctx, state, 'sell-all', 886, 64, 310, 40,
    state.inventory.length ? `Sell basket: ${state.inventory.length} fish · ${basketValue}c` : 'Basket is empty',
    { primary: state.inventory.length > 0, disabled: !state.inventory.length, size: 16 });
  // item grid: one column per category — 5 rods, 4 lines, 6 baits, 3 charms = 18 upgrades
  const cats = ['rod', 'line', 'bait', 'charm'];
  cats.forEach((cat, col) => {
    const x = 84 + col * 282, w = 268;
    label(ctx, `${CATEGORY_LABELS[cat].toUpperCase()} (${SHOP_ITEMS.filter((i) => i.category === cat).length})`, x + 4, 122, 13.5, GOLD, 'left', '800');
    SHOP_ITEMS.filter((i) => i.category === cat).forEach((item, r) => {
      const y = 134 + r * 47, h = 42;
      const owned = state.ownedItems.includes(item.id);
      const equipped = cat !== 'charm' && state.equipped[cat] === item.id;
      panel(ctx, x, y, w, h, equipped ? 'rgba(38,92,72,0.92)' : 'rgba(18,52,70,0.9)', equipped ? '#7fd4a8' : 'rgba(255,255,255,0.22)');
      label(ctx, truncate(item.name, 21), x + 12, y + 13, 14.5, equipped ? '#a8e6cf' : INK, 'left', '800');
      label(ctx, truncate(item.blurb, 44), x + 12, y + 31, 10.5, '#a9c6d8', 'left', '500');
      if (cat === 'charm' && owned) label(ctx, 'OWNED ✓', x + w - 12, y + 13, 12.5, '#7fd4a8', 'right', '800');
      else if (equipped) label(ctx, 'EQUIPPED ✓', x + w - 12, y + 13, 12.5, '#7fd4a8', 'right', '800');
      else if (owned) button(ctx, state, `equip:${item.id}`, x + w - 84, y + 4, 74, 24, 'Equip', { size: 13 });
      else button(ctx, state, `buy:${item.id}`, x + w - 84, y + 4, 74, 24, `${item.price}c`, { disabled: state.coins < item.price, size: 14 });
    });
  });
  // keeper's note fills the short charms column
  panel(ctx, 84 + 3 * 282, 134 + 3 * 47, 268, 88, 'rgba(58,44,20,0.85)', 'rgba(255,209,102,0.45)');
  label(ctx, 'Nia says:', 84 + 3 * 282 + 14, 134 + 3 * 47 + 18, 13.5, GOLD, 'left', '800');
  label(ctx, '"Glow grubs for rarities,', 84 + 3 * 282 + 14, 134 + 3 * 47 + 42, 13, '#ffe5b4');
  label(ctx, 'braided line for grouper."', 84 + 3 * 282 + 14, 134 + 3 * 47 + 62, 13, '#ffe5b4');
  label(ctx, 'GEAR NOW', 84 + 3 * 282 + 4, 380, 12.5, GOLD, 'left', '800');
  const g = state.gear;
  label(ctx, `rod ×${g.power.toFixed(2)} · line ${g.tensionMax} · bite ×${g.biteRate.toFixed(2)}`, 84 + 3 * 282 + 4, 398, 12, '#cfe8f5');
  label(ctx, `rare +${Math.round(g.rareBonus * 100)}% · sales +${Math.round(g.priceBonus * 100)}%`, 84 + 3 * 282 + 4, 414, 12, '#cfe8f5');
  button(ctx, state, 'back-menu', 84, 424, 150, 34, '← Back', { size: 15 });
}

export function drawLogbook(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,26,40,0.55)';
  ctx.fillRect(0, 0, 1280, 480);
  panel(ctx, 60, 24, 1160, 432);
  titleText(ctx, "Angler's Logbook", 100, 58, 34, '#fff7e0', 'left');
  label(ctx, `${state.log.completionLabel()} · ${state.log.totalCatches} catches counted · Day ${state.day}, ${formatClock(state.clockMin)}`, 100, 90, 15, '#bcd8e8');
  // left: recent entries
  label(ctx, 'RECENT CATCHES', 100, 122, 13, GOLD, 'left', '800');
  state.log.recent(8).forEach((e, i) => {
    const y = 144 + i * 33;
    const sp = SPECIES.find((s) => s.id === e.speciesId);
    if (sp) drawFishShape(ctx, 132, y, 44, sp, false, t + i);
    label(ctx, `#${e.number} ${e.name}`, 168, y - 7, 15, INK, 'left', '800');
    label(ctx, `${e.lengthCm} cm · ${e.weightKg} kg · ${e.price}c · ${e.spotName}, day ${e.day} ${e.clockLabel}`, 168, y + 10, 12, '#a9c6d8');
    const r = rarityById(e.rarity);
    label(ctx, r.label.toUpperCase(), 640, y, 12.5, r.color, 'right', '800');
  });
  if (!state.log.totalCatches) label(ctx, 'No fish yet — your first catch starts the journal.', 100, 160, 16, INK);
  // right: species checklist + records + quests
  label(ctx, 'SPECIES CHECKLIST', 700, 122, 13, GOLD, 'left', '800');
  const seen = state.log.speciesSeen();
  SPECIES.forEach((sp, i) => {
    const col = Math.floor(i / 15), row = i % 15;
    const x = 700 + col * 252, y = 140 + row * 17.5;
    const got = seen.has(sp.id);
    label(ctx, got ? `✓ ${sp.name}` : `· ${sp.name}`, x, y, 12.5, got ? rarityById(sp.rarity).color : 'rgba(200,215,225,0.45)', 'left', got ? '700' : '500');
  });
  const lines = state.log.summaryLines();
  button(ctx, state, 'back-menu', 100, 408, 170, 38, '← Back', { size: 16 });
  label(ctx, lines[2], 700, 414, 14, '#ffe5b4', 'left', '700');
  label(ctx, lines[3], 700, 436, 14, '#ffe5b4', 'left', '700');
}

export function drawSummary(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,20,36,0.62)';
  ctx.fillRect(0, 0, 1280, 480);
  panel(ctx, 240, 14, 800, 452);
  titleText(ctx, `Day ${state.day} — Sundown Summary`, 640, 56, 36);
  const d = state.dayStats;
  const rows = [
    ['Fish caught today', `${d.catches}`],
    ['Casts made', `${d.casts}`],
    ['Coins earned from sales', `${d.earned}c`],
    ['Biggest fish today', d.biggestName ? `${d.biggestName}, ${d.biggestKg} kg` : '—'],
    ['Species caught today', `${d.speciesToday}`],
    ['Basket still to sell', `${state.inventory.length} fish`],
    ['Logbook total', `${state.log.totalCatches} catches · ${state.log.speciesCount()}/${SPECIES.length} species`],
    ['Coins in purse', formatCoins(state.coins)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 104 + i * 30;
    label(ctx, k, 330, y, 16.5, '#bcd8e8');
    label(ctx, v, 950, y, 16.5, INK, 'right', '800');
  });
  label(ctx, 'DAILY GOALS', 330, 354, 13, GOLD, 'left', '800');
  const done = QUESTS.filter((q) => questProgress(q, d).done);
  if (!done.length) label(ctx, 'No goals completed today — tomorrow is another tide.', 330, 378, 14.5, '#a8e6cf');
  else {
    label(ctx, done.slice(0, 4).map((q) => `✓ ${q.title}`).join('   '), 330, 374, 14.5, '#a8e6cf');
    if (done.length > 4) label(ctx, done.slice(4).map((q) => `✓ ${q.title}`).join('   '), 330, 394, 14.5, '#a8e6cf');
  }
  button(ctx, state, 'next-day', 505, 404, 270, 44, `Start day ${state.day + 1} →`, { primary: true, size: 18 });
}

export function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(8,26,40,0.6)';
  ctx.fillRect(0, 0, 1280, 480);
  panel(ctx, 190, 36, 900, 408);
  titleText(ctx, 'How to fish', 640, 76, 36);
  const lines = [
    ['Aim', 'A / D or ← / → (or move the mouse) chooses how far out you cast.'],
    ['Cast', 'Hold SPACE or the mouse to charge power, release to cast. 86–97% is a perfect cast.'],
    ['Wait', 'Watch the bobber. Ripples may be nibbles — wait for the splash and the "!".'],
    ['Hook', 'Press SPACE / click the instant it bites, before the window closes.'],
    ['Reel', 'Hold to reel, let go when the fish surges. Keep the needle in the green zone;'],
    ['', 'pin it in the red and the line snaps. Land the fish to count it in the logbook.'],
    ['Sell & upgrade', 'B opens Nia\'s market: sell the basket, buy 5 rods, 4 lines, 6 baits, 3 charms.'],
    ['Explore', 'Keys 1–6 pick a water. Unlock all 6 spots and record all 30 species.'],
    ['Day cycle', 'You fish 06:00–19:00. Sundown brings the summary and 12 daily goals pay out.'],
    ['Keys', 'L logbook · B shop · P pause · N mute · Esc menu. Everything works by mouse too.'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 124 + i * 30;
    label(ctx, k, 280, y, 16, GOLD, 'left', '800');
    label(ctx, v, 440, y, 15.5, INK);
  });
  button(ctx, state, 'back-menu', 555, 392, 170, 40, '← Back', { primary: true, size: 16 });
}

export function drawPause(ctx, state) {
  ctx.fillStyle = 'rgba(8,26,40,0.55)';
  ctx.fillRect(0, 0, 1280, 480);
  panel(ctx, 440, 130, 400, 220);
  titleText(ctx, 'Paused', 640, 176, 38);
  label(ctx, 'The tide waits for no one — except you, briefly.', 640, 214, 14.5, '#bcd8e8', 'center');
  button(ctx, state, 'resume', 520, 240, 240, 44, 'Resume fishing', { primary: true, size: 17 });
  button(ctx, state, 'back-menu', 520, 296, 240, 40, 'Back to menu', { size: 15 });
}

export function drawCatchCard(ctx, state, t) {
  const c = state.lastCatch;
  if (!c) return;
  const r = rarityById(c.rarity);
  const pop = Math.min(1, state.catchCardT * 3);
  const w = 460 * (0.7 + 0.3 * pop), h = 168;
  const x = 640 - w / 2, y = 96;
  panel(ctx, x, y, w, h, 'rgba(12,42,56,0.94)', r.color);
  label(ctx, c.trophy ? '★ TROPHY CATCH ★' : 'CAUGHT!', 640, y + 26, 15, r.color, 'center', '800');
  const sp = SPECIES.find((s) => s.id === c.speciesId);
  if (sp) drawFishShape(ctx, 640, y + 76, 150, sp, false, t);
  titleText(ctx, c.name, 640, y + 122, 27);
  label(ctx, `${r.label} · ${c.lengthCm} cm · ${c.weightKg} kg · worth ${c.price} coins · catch #${state.log.totalCatches}`, 640, y + 148, 14.5, '#ffe5b4', 'center', '700');
}

export function drawQuestToast(ctx, state) {
  if (!state.questToast) return;
  panel(ctx, 880, 74, 388, 54, 'rgba(24,70,52,0.92)', '#7fd4a8');
  label(ctx, '✓ Daily goal complete', 1074, 92, 14, '#a8e6cf', 'center', '800');
  label(ctx, state.questToast, 1074, 113, 15, INK, 'center', '700');
}
