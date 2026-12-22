// Aggregate
export function aggregate(matches, championIds) {
  const counts = new Map();
  const seen = new Set();
  for (const match of matches) {
    if (!match?.metadata?.matchId || seen.has(match.metadata.matchId)) continue;
    seen.add(match.metadata.matchId);
    const info = match.info;
    if (!info || info.queueId !== 420 || info.gameMode !== "CLASSIC") continue;
    const version = /^(\d+\.\d+)\./.exec(info.gameVersion || "");
    if (!version || !Array.isArray(info.participants)) continue;
    const bottom = info.participants.filter(p => p.teamPosition === "BOTTOM");
    if (bottom.length !== 2 || bottom[0].teamId === bottom[1].teamId) continue;
    if (!bottom.every(p => championIds.has(p.championName) && typeof p.win === "boolean")) continue;
    if (bottom[0].championName === bottom[1].championName) continue;
    for (let i = 0; i < 2; i++) {
      const a = bottom[i], b = bottom[1-i];
      const key = [version[1], a.championName, b.championName].join("|");
      const row = counts.get(key) || {patch:version[1], champion:a.championName, opponent:b.championName, games:0, wins:0};
      row.games++; if (a.win) row.wins++;
      counts.set(key, row);
    }
  }
  return [...counts.values()].sort((a,b) => [a.patch,a.champion,a.opponent].join("|").localeCompare([b.patch,b.champion,b.opponent].join("|")));
}
