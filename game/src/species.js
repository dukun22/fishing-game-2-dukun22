// species.js — the 30 named fish of the Six Waters, rarity tiers and catch rolling.
import { pickWeighted } from './utils.js';

export const RARITIES = [
  { id: 'common', label: 'Common', color: '#b8d8c8', weight: 100, priceMul: 1 },
  { id: 'uncommon', label: 'Uncommon', color: '#7fd4a8', weight: 46, priceMul: 1.5 },
  { id: 'rare', label: 'Rare', color: '#5ec8e8', weight: 19, priceMul: 2.4 },
  { id: 'epic', label: 'Epic', color: '#c99bf2', weight: 7, priceMul: 3.6 },
  { id: 'legendary', label: 'Legendary', color: '#ffd166', weight: 2.2, priceMul: 5.5 },
];
export const rarityById = (id) => RARITIES.find((r) => r.id === id) ?? RARITIES[0];

// body: silhouette family drawn by render-scene.js; pattern: stripe|spots|bands|plain|glow
const S = (id, name, rarity, spots, minCm, maxCm, pricePerKg, fight, body, pattern, colors, blurb) =>
  ({ id, name, rarity, spots, minCm, maxCm, pricePerKg, fight, body, pattern, colors, blurb });

export const SPECIES = [
  S('silver-sardine', 'Silver Sardine', 'common', ['pier', 'coral'], 9, 18, 14, 0.5, 'slim', 'plain', ['#cfd8dc', '#8fb6c4', '#5d7f8c'], 'Flashing shoals under the pier planks.'),
  S('dock-perch', 'Dock Perch', 'common', ['pier', 'lotus'], 14, 32, 22, 0.8, 'deep', 'bands', ['#a8c686', '#6f9a52', '#3f6134'], 'Lives in the shade of moored boats.'),
  S('mudskipper', 'Marsh Mudskipper', 'common', ['mangrove'], 8, 16, 18, 0.6, 'slim', 'spots', ['#b09a72', '#7d6a4a', '#4c3f2a'], 'Walks the mud at low tide, eyes up.'),
  S('rice-paddy-eel', 'Paddy Ditch Eel', 'common', ['lotus', 'mangrove'], 25, 60, 26, 1.1, 'eel', 'plain', ['#7a8b5a', '#55663c', '#33401f'], 'Slips between lotus roots after rain.'),
  S('bluegill-sunfish', 'Sunny Bluegill', 'common', ['lotus', 'highland'], 12, 26, 20, 0.7, 'deep', 'spots', ['#f2c94c', '#e08e45', '#7a5a2e'], 'A coin of sunlight with fins.'),
  S('river-catfish', 'Whisker Catfish', 'uncommon', ['mangrove', 'pier'], 30, 85, 30, 1.6, 'catfish', 'plain', ['#8d99ae', '#5d6b82', '#37415c'], 'Tastes the river with six whiskers.'),
  S('mangrove-snapper', 'Mangrove Snapper', 'uncommon', ['mangrove', 'coral'], 24, 55, 44, 1.5, 'deep', 'stripe', ['#e5989b', '#c1666b', '#7f3b40'], 'Ambush hunter of the root tangles.'),
  S('lotus-koi', 'Lotus Pond Koi', 'uncommon', ['lotus'], 28, 70, 52, 1.2, 'koi', 'spots', ['#fff3e0', '#f28c38', '#b3541e'], 'An escaped garden jewel, still tame.'),
  S('glass-minnow', 'Glass Minnow', 'common', ['highland', 'lotus'], 6, 12, 16, 0.4, 'slim', 'plain', ['#e8f6f9', '#a9d6de', '#6fa8b5'], 'Almost invisible until it turns.'),
  S('rainbow-trout', 'Mirror Rainbow Trout', 'uncommon', ['highland'], 26, 58, 58, 1.9, 'trout', 'spots', ['#a8dadc', '#e07a5f', '#3d6e8a'], 'Wears the whole dawn on its flank.'),
  S('coral-grouper', 'Coral Grouper', 'rare', ['coral', 'reef'], 35, 90, 86, 2.3, 'deep', 'spots', ['#e07a5f', '#b3543e', '#6e2f22'], 'A reef landlord with a huge mouth.'),
  S('parrotfish', 'Teal Parrotfish', 'uncommon', ['coral'], 22, 48, 48, 1.4, 'deep', 'bands', ['#2ec4b6', '#1a8a7d', '#0e5a50'], 'Crunches coral into white sand.'),
  S('needlefish', 'Silver Needlefish', 'uncommon', ['pier', 'reef'], 40, 95, 40, 1.7, 'slim', 'stripe', ['#d9e6ec', '#7fa8bc', '#46687c'], 'Skips across the surface like a thrown dart.'),
  S('golden-mackerel', 'Golden Mackerel', 'rare', ['pier', 'reef'], 34, 72, 92, 2.5, 'slim', 'bands', ['#ffd166', '#e0a83e', '#8a5f1a'], 'Fast, bright, and worth chasing.'),
  S('moon-jellyfish-eater', 'Moonfin Trevally', 'rare', ['reef', 'coral'], 38, 84, 98, 2.6, 'deep', 'stripe', ['#cdb4f6', '#8e6cc8', '#4f3577'], 'Hunts by moonlight over the drop-off.'),
  S('giant-gourami', 'Giant Gourami', 'rare', ['lotus', 'mangrove'], 40, 75, 74, 2.0, 'deep', 'bands', ['#c9b458', '#97853a', '#5c4f20'], 'Slow, wise, and famously stubborn.'),
  S('arowana', 'River Dragon Arowana', 'epic', ['mangrove', 'lotus'], 50, 105, 210, 3.1, 'koi', 'stripe', ['#f4d35e', '#d9a441', '#7a5a14'], 'Armoured in coins of living gold.'),
  S('stingray', 'Lagoon Stingray', 'epic', ['coral', 'pier'], 60, 140, 150, 2.8, 'ray', 'spots', ['#9db4c0', '#6b8794', '#3d545e'], 'A silent wing gliding over sand.'),
  S('swordfish-pup', 'Young Swordfish', 'epic', ['reef'], 80, 170, 240, 3.6, 'slim', 'plain', ['#5e7fb8', '#3a5587', '#1e3050'], 'All speed and one bright blade.'),
  S('crystal-salmon', 'Crystal Salmon', 'epic', ['highland'], 45, 92, 190, 3.2, 'trout', 'glow', ['#dff6ff', '#8fd0e8', '#4a7fa5'], 'Scales like river ice at sunrise.'),
  S('lantern-angler', 'Lantern Anglerfish', 'epic', ['reef'], 30, 68, 220, 2.7, 'deep', 'glow', ['#4a4e69', '#2e3150', '#ffd166'], 'Carries its own small moon.'),
  S('koi-emperor', 'Emperor Koi', 'legendary', ['lotus'], 70, 120, 520, 3.4, 'koi', 'spots', ['#ffffff', '#e63946', '#8f1d2c'], 'Said to grant one wish per decade.'),
  S('golden-arowana-king', 'King Golden Arowana', 'legendary', ['mangrove'], 80, 130, 640, 3.8, 'koi', 'glow', ['#ffe66d', '#f2b705', '#8a5f00'], 'The mangrove keeps one king only.'),
  S('starfall-tuna', 'Starfall Tuna', 'legendary', ['reef'], 110, 220, 580, 4.4, 'slim', 'glow', ['#7b8cde', '#4756a8', '#ffd166'], 'Falls from dark water like a meteor.'),
  S('old-pier-sturgeon', 'Old Pier Sturgeon', 'legendary', ['pier'], 120, 240, 540, 4.0, 'catfish', 'bands', ['#a7b8a0', '#71806a', '#3f4a3a'], 'Older than the pier itself, maybe.'),
  S('frost-pike', 'Frost Pike', 'rare', ['highland'], 50, 110, 110, 2.9, 'slim', 'spots', ['#cfe8d8', '#7fae94', '#3f6b52'], 'A green arrow under cold water.'),
  S('clown-trigger', 'Clown Triggerfish', 'rare', ['coral'], 18, 40, 120, 1.8, 'deep', 'spots', ['#ffd60a', '#2b2d42', '#ffffff'], 'Painted by a very confident artist.'),
  S('electric-eel', 'Storm Electric Eel', 'epic', ['mangrove', 'lotus'], 70, 160, 260, 3.3, 'eel', 'glow', ['#6a7fdb', '#3f4fa3', '#ffd166'], 'The water hums before it strikes.'),
  S('pearl-oyster-fish', 'Pearl Wrasse', 'rare', ['coral', 'reef'], 16, 34, 130, 1.6, 'slim', 'stripe', ['#f6d8e8', '#e598c8', '#9a4a7a'], 'Shimmers pink over the pearl beds.'),
  S('dawn-bass', 'Dawn Chorus Bass', 'uncommon', ['pier', 'highland', 'lotus'], 28, 64, 56, 2.1, 'deep', 'stripe', ['#94b8a4', '#5c8468', '#2f4a3a'], 'Strikes hardest in the first light.'),
];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);
export function speciesAtSpot(spotId) { return SPECIES.filter((s) => s.spots.includes(spotId)); }

/** Pick which species bites, honouring rarity weights and the bait's rare bonus. */
export function pickSpecies(spotId, rng, rareBonus = 0) {
  const pool = speciesAtSpot(spotId);
  return pickWeighted(rng, pool.map((s) => {
    const base = rarityById(s.rarity).weight;
    const boosted = s.rarity === 'common' ? base : base * (1 + rareBonus);
    return { value: s, weight: boosted };
  }));
}

/** Roll a concrete catch: length, weight, price and a trophy flag for the top 8% sizes. */
export function rollCatch(species, rng) {
  const t = Math.pow(rng(), 1.35); // most fish are modest, giants are earned
  const lengthCm = Math.round((species.minCm + (species.maxCm - species.minCm) * t) * 10) / 10;
  const weightKg = Math.round(Math.pow(lengthCm / 42, 3) * 10) / 10 || 0.1;
  // Price grows with the square root of weight, so a giant is a jackpot, not a broken economy.
  const price = Math.max(2, Math.round(Math.sqrt(weightKg) * species.pricePerKg * rarityById(species.rarity).priceMul));
  return { speciesId: species.id, name: species.name, rarity: species.rarity, lengthCm, weightKg, price, trophy: t > 0.92 };
}
export function describeCatch(c) {
  return `${c.name} — ${c.lengthCm} cm, ${c.weightKg} kg, worth ${c.price} coins`;
}
