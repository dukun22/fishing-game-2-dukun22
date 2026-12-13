// quests.js — 12 daily goals. Progress is read from the day's stats; rewards pay in coins.
const Q = (id, title, detail, target, reward, metric) => ({ id, title, detail, target, reward, metric });

export const QUESTS = [
  Q('first-light', 'First Light', 'Catch 3 fish today', 3, 60, 'catches'),
  Q('busy-dock', 'Busy Dock', 'Catch 8 fish today', 8, 150, 'catches'),
  Q('full-basket', 'Full Basket', 'Catch 15 fish today', 15, 320, 'catches'),
  Q('rare-find', 'Rare Find', 'Catch 1 rare-or-better fish', 1, 180, 'rare'),
  Q('epic-tale', 'An Epic Tale', 'Catch 1 epic-or-better fish', 1, 450, 'epic'),
  Q('heavy-lifter', 'Heavy Lifter', 'Land a fish over 5 kg', 5, 200, 'biggestKg'),
  Q('monster', 'Monster of the Deep', 'Land a fish over 15 kg', 15, 600, 'biggestKg'),
  Q('species-hunter', 'Species Hunter', 'Catch 5 different species today', 5, 260, 'speciesToday'),
  Q('market-day', 'Market Day', 'Earn 500 coins from sales today', 500, 200, 'earned'),
  Q('rich-haul', 'Rich Haul', 'Earn 2,000 coins from sales today', 2000, 700, 'earned'),
  Q('steady-hands', 'Steady Hands', 'Land 3 fish without the line snapping', 3, 160, 'cleanStreak'),
  Q('perfect-reel', 'Perfect Reel', 'Land a fish keeping tension in the green', 1, 240, 'perfectReels'),
];
export function questProgress(quest, dayStats) {
  const raw = dayStats[quest.metric] ?? 0;
  return { current: Math.min(raw, quest.target), target: quest.target, done: raw >= quest.target };
}
export function claimableQuests(dayStats, claimedIds) {
  return QUESTS.filter((q) => !claimedIds.includes(q.id) && questProgress(q, dayStats).done);
}
/** The closest unfinished goal, for a gentle nudge in the HUD message. */
export function nextQuestHint(dayStats, claimedIds) {
  const open = QUESTS.filter((q) => !claimedIds.includes(q.id) && !questProgress(q, dayStats).done);
  if (!open.length) return 'All daily goals complete — a fine day\'s fishing.';
  const q = open.sort((a, b) =>
    questProgress(b, dayStats).current / b.target - questProgress(a, dayStats).current / a.target)[0];
  const p = questProgress(q, dayStats);
  return `Next goal: ${q.title} (${p.current}/${p.target}) for ${q.reward} coins.`;
}
export function questSummary(dayStats, claimedIds) {
  const done = QUESTS.filter((q) => questProgress(q, dayStats).done).length;
  return `${done}/${QUESTS.length} daily goals complete, ${claimedIds.length} rewards claimed`;
}
