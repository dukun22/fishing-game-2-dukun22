// logbook.js — the counted catch journal: every landed fish is recorded here.
import { SPECIES, rarityById } from './species.js';

export class Logbook {
  constructor() { this.entries = []; }
  add(catchRecord, spotName, day, clockLabel) {
    const entry = { ...catchRecord, spotName, day, clockLabel, number: this.entries.length + 1 };
    this.entries.push(entry);
    return entry;
  }
  get totalCatches() { return this.entries.length; }
  speciesSeen() { return new Set(this.entries.map((e) => e.speciesId)); }
  speciesCount() { return this.speciesSeen().size; }
  bestOf(speciesId) {
    return this.entries.filter((e) => e.speciesId === speciesId)
      .sort((a, b) => b.weightKg - a.weightKg)[0] ?? null;
  }
  biggest() { return [...this.entries].sort((a, b) => b.weightKg - a.weightKg)[0] ?? null; }
  mostValuable() { return [...this.entries].sort((a, b) => b.price - a.price)[0] ?? null; }
  byRarity() {
    const counts = {};
    for (const e of this.entries) counts[e.rarity] = (counts[e.rarity] ?? 0) + 1;
    return counts;
  }
  recent(n) { return this.entries.slice(-n).reverse(); }
  completionLabel() { return `${this.speciesCount()} of ${SPECIES.length} species recorded`; }
  summaryLines() {
    const big = this.biggest(), rich = this.mostValuable();
    return [
      `Total catches counted: ${this.totalCatches}`,
      `Species recorded: ${this.speciesCount()} / ${SPECIES.length}`,
      big ? `Biggest: ${big.name}, ${big.weightKg} kg (${big.lengthCm} cm)` : 'Biggest: —',
      rich ? `Most valuable: ${rich.name}, ${rich.price} coins` : 'Most valuable: —',
    ];
  }
}
export function rarityBadge(rarityId) {
  const r = rarityById(rarityId);
  return { label: r.label, color: r.color };
}
/** A believable mid-game journal for the deterministic logbook screenshot. */
export function seedDemoLogbook() {
  const log = new Logbook();
  const demo = [
    ['silver-sardine', 'Silver Sardine', 'common', 15.2, 0.1, 3, 'Dawnlight Pier'],
    ['dock-perch', 'Dock Perch', 'common', 28.4, 0.3, 8, 'Dawnlight Pier'],
    ['dawn-bass', 'Dawn Chorus Bass', 'uncommon', 52.0, 1.9, 116, 'Dawnlight Pier'],
    ['mangrove-snapper', 'Mangrove Snapper', 'uncommon', 44.6, 1.2, 72, 'Mangrove Bend'],
    ['lotus-koi', 'Lotus Pond Koi', 'uncommon', 61.3, 3.1, 137, 'Lotus Pond'],
    ['giant-gourami', 'Giant Gourami', 'rare', 68.0, 4.4, 373, 'Lotus Pond'],
    ['golden-mackerel', 'Golden Mackerel', 'rare', 63.5, 3.4, 407, 'Dawnlight Pier'],
    ['arowana', 'River Dragon Arowana', 'epic', 92.0, 10.4, 2437, 'Mangrove Bend'],
    ['rainbow-trout', 'Mirror Rainbow Trout', 'uncommon', 49.8, 1.7, 113, 'Highland Mirror Lake'],
    ['crystal-salmon', 'Crystal Salmon', 'epic', 81.0, 7.2, 1835, 'Highland Mirror Lake'],
    ['coral-grouper', 'Coral Grouper', 'rare', 77.4, 6.3, 518, 'Coral Shallows'],
    ['koi-emperor', 'Emperor Koi', 'legendary', 88.0, 8.2, 8192, 'Lotus Pond'],
  ];
  const times = ['06:15', '06:40', '07:15', '07:40', '08:15', '08:40', '09:15', '09:40', '10:15', '10:40', '11:15', '11:40'];
  demo.forEach(([speciesId, name, rarity, lengthCm, weightKg, price, spotName], i) => {
    log.add({ speciesId, name, rarity, lengthCm, weightKg, price, trophy: i > 9 }, spotName, 3, times[i]);
  });
  return log;
}
