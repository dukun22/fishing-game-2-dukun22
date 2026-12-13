// shop.js — 18 purchasable upgrades: 5 rods, 4 lines, 6 baits, 3 charms. Every stat is real.
const I = (id, category, name, price, blurb, stats) => ({ id, category, name, price, blurb, stats });

export const SHOP_ITEMS = [
  I('rod-bamboo', 'rod', 'Bamboo Pole', 0, 'Your grandfather\'s pole. Honest and bendy.', { power: 1.0, control: 1.0 }),
  I('rod-fibreglass', 'rod', 'Fibreglass Rod', 180, 'Longer casts, softer hook-sets.', { power: 1.25, control: 1.15 }),
  I('rod-carbon', 'rod', 'Carbon Weave Rod', 650, 'Feather-light, lightning hook-set.', { power: 1.55, control: 1.35 }),
  I('rod-titan', 'rod', 'Titan Surf Rod', 1600, 'Built for reef monsters and long casts.', { power: 1.9, control: 1.6 }),
  I('rod-dragon', 'rod', 'Dragonbone Rod', 3800, 'Carved by the Night Fisher. It hums.', { power: 2.4, control: 2.0 }),
  I('line-twine', 'line', 'Hemp Twine', 0, 'It holds. Usually.', { tensionMax: 100, snapGuard: 0 }),
  I('line-nylon', 'line', 'Nylon Line', 120, 'Smooth and forgiving under strain.', { tensionMax: 125, snapGuard: 0.4 }),
  I('line-braid', 'line', 'Braided Line', 520, 'Thin, strong, sings in the wind.', { tensionMax: 155, snapGuard: 0.9 }),
  I('line-starwire', 'line', 'Starwire Line', 1500, 'Woven with reef-glass thread.', { tensionMax: 195, snapGuard: 1.6 }),
  I('bait-bread', 'bait', 'Bread Crumb', 0, 'Perch cannot resist it. Mostly perch.', { biteRate: 1.0, rareBonus: 0 }),
  I('bait-worm', 'bait', 'Garden Worms', 60, 'The classic. Everything bites worms.', { biteRate: 1.35, rareBonus: 0.15 }),
  I('bait-shrimp', 'bait', 'River Shrimp', 200, 'Snapper and grouper come running.', { biteRate: 1.6, rareBonus: 0.45 }),
  I('bait-glow', 'bait', 'Glow Grubs', 480, 'They shine. Curious rarities investigate.', { biteRate: 1.8, rareBonus: 0.9 }),
  I('bait-golden', 'bait', 'Golden Corn', 950, 'Sari\'s secret recipe, sun-cured.', { biteRate: 2.1, rareBonus: 1.5 }),
  I('bait-starfall', 'bait', 'Starfall Lure', 2200, 'It fell from the sky. Fish remember.', { biteRate: 2.5, rareBonus: 2.4 }),
  I('charm-shell', 'charm', 'Lucky Shell Charm', 300, '+10% sale prices at the market stall.', { priceBonus: 0.10 }),
  I('charm-pearl', 'charm', 'Pearl Charm', 900, '+25% sale prices, and it glows softly.', { priceBonus: 0.25 }),
  I('charm-compass', 'charm', 'Angler\'s Compass', 1400, 'Bites come 30% faster wherever you stand.', { biteRateMul: 1.3 }),
];
export const itemById = (id) => SHOP_ITEMS.find((i) => i.id === id);
export const itemsInCategory = (cat) => SHOP_ITEMS.filter((i) => i.category === cat);
export const CATEGORY_LABELS = { rod: 'Rods', line: 'Lines', bait: 'Bait', charm: 'Charms' };

/** Combine equipped rod/line/bait plus owned charms into the numbers the game actually uses. */
export function gearStats(equipped, ownedIds) {
  const rod = itemById(equipped.rod)?.stats ?? {};
  const line = itemById(equipped.line)?.stats ?? {};
  const bait = itemById(equipped.bait)?.stats ?? {};
  let priceBonus = 0, biteRateMul = 1;
  for (const id of ownedIds) {
    const s = itemById(id)?.stats ?? {};
    priceBonus += s.priceBonus ?? 0;
    biteRateMul *= s.biteRateMul ?? 1;
  }
  return {
    power: rod.power ?? 1, control: rod.control ?? 1,
    tensionMax: line.tensionMax ?? 100, snapGuard: line.snapGuard ?? 0,
    biteRate: (bait.biteRate ?? 1) * biteRateMul, rareBonus: bait.rareBonus ?? 0,
    priceBonus,
  };
}
export function sellValue(catchRecord, priceBonus) {
  return Math.round(catchRecord.price * (1 + priceBonus));
}
/** One-line summary of the live gear numbers, shown in the shop footer. */
export function gearSummary(gear) {
  return `rod power ×${gear.power.toFixed(2)} · line holds ${gear.tensionMax} tension · ` +
    `bite rate ×${gear.biteRate.toFixed(2)} · rare bonus +${Math.round(gear.rareBonus * 100)}% · ` +
    `sale bonus +${Math.round(gear.priceBonus * 100)}%`;
}
/** Short HUD name, e.g. "Carbon Weave Rod" -> "Carbon rod". */
export function shortItemName(item) {
  if (!item) return '';
  return `${item.name.split(' ')[0]} ${item.category}`;
}
