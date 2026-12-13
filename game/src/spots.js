// spots.js — six named fishing waters, each with its own palette, scenery and keeper.
export const SPOTS = [
  {
    id: 'pier', name: 'Dawnlight Pier', unlockCoins: 0, keeper: 'Old Bara',
    tagline: 'Gulls, planks and the first light of the day.',
    keeperLine: 'Bara: "Cast past the third piling, kid. The perch hide in its shadow."',
    sky: ['#ffd9a0', '#ffb4a2', '#7fb3d5'], hill: '#5d7f6a', hillFar: '#8fb0a0',
    water: ['#3e8fb0', '#1d5a7a', '#123c55'], sand: '#e8d5a8', accent: '#e07a5f', scenery: 'pier',
  },
  {
    id: 'mangrove', name: 'Mangrove Bend', unlockCoins: 250, keeper: 'Nia the bait seller',
    tagline: 'Root tangles, mudskippers and patient snapper.',
    keeperLine: 'Nia: "Watch the roots. Arowana cruise the bend when the tide turns."',
    sky: ['#cdeac0', '#8fd0a8', '#4a90a4'], hill: '#2f6b4f', hillFar: '#5c9a78',
    water: ['#4a9a8a', '#27695e', '#17463e'], sand: '#c9b458', accent: '#f2c94c', scenery: 'mangrove',
  },
  {
    id: 'lotus', name: 'Lotus Pond', unlockCoins: 600, keeper: 'Grandma Sari',
    tagline: 'Still water, pink blooms and a very old koi.',
    keeperLine: 'Sari: "The Emperor Koi shows itself to quiet hands, dear."',
    sky: ['#ffe5ec', '#ffc2d4', '#8ecae6'], hill: '#6a9a7a', hillFar: '#a8c8a8',
    water: ['#5ab0a8', '#2f7f7a', '#1c5552'], sand: '#d8c8a8', accent: '#ef6f9c', scenery: 'lotus',
  },
  {
    id: 'coral', name: 'Coral Shallows', unlockCoins: 1200, keeper: 'Captain Raka',
    tagline: 'Turquoise flats over gardens of living coral.',
    keeperLine: 'Raka: "Grouper own the coral heads. Bring a strong line, sailor."',
    sky: ['#caf0f8', '#90e0ef', '#48cae4'], hill: '#3a9a8c', hillFar: '#7ac8b8',
    water: ['#48cae4', '#1a8ab5', '#0e5a7a'], sand: '#f6e8c8', accent: '#ff8fa3', scenery: 'coral',
  },
  {
    id: 'highland', name: 'Highland Mirror Lake', unlockCoins: 2200, keeper: 'Warden Tala',
    tagline: 'Cold, clear and ringed by pine-dark peaks.',
    keeperLine: 'Tala: "Crystal salmon rise where the meltwater falls in."',
    sky: ['#dbeafe', '#a8c8ec', '#6a8fc0'], hill: '#3d5a73', hillFar: '#7a9ab5',
    water: ['#5a9ac8', '#2f6390', '#1a4066'], sand: '#b8c4c8', accent: '#e07a5f', scenery: 'highland',
  },
  {
    id: 'reef', name: 'Starfall Reef', unlockCoins: 4000, keeper: 'The Night Fisher',
    tagline: 'Open night water where tuna fall like stars.',
    keeperLine: 'Night Fisher: "…the lantern fish light the way down. Follow them."',
    sky: ['#2b2d5c', '#4a4e8a', '#1a1c40'], hill: '#23264a', hillFar: '#3a3e6e',
    water: ['#2a4a7a', '#18304f', '#0c1c30'], sand: '#8a94a8', accent: '#ffd166', scenery: 'reef',
  },
];
export const spotById = (id) => SPOTS.find((s) => s.id === id) ?? SPOTS[0];
/** Short keeper name that fits a menu card, e.g. "Nia the bait seller" -> "Nia". */
const SHORT_KEEPERS = { pier: 'Bara', mangrove: 'Nia', lotus: 'Sari', coral: 'Raka', highland: 'Tala', reef: 'Night Fisher' };
export function shortKeeperName(spot) { return SHORT_KEEPERS[spot.id] ?? spot.keeper; }
export function isSpotUnlocked(spot, unlockedIds) { return unlockedIds.includes(spot.id); }
export function nextLockedSpot(unlockedIds) { return SPOTS.find((s) => !unlockedIds.includes(s.id)) ?? null; }
