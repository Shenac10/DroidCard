// Mod formulas from osu!droid (ModHardRock, ModEasy, ModReallyEasy and applyModsToBeatmapDifficulty).
export type MapDifficulty = { cs: string; ar: string; od: string; hp: string };

export function getTrackRate(mods: string[], customSpeed: number): number {
  let rate = customSpeed;
  if (mods.includes("DT") || mods.includes("NC")) rate *= 1.5;
  if (mods.includes("HT")) rate *= 0.75;
  return rate;
}

export function applyDroidMods(base: MapDifficulty, mods: string[], rate: number): MapDifficulty {
  const read = (v: string) => (v.trim() === "" ? NaN : Number(v.replace(",", ".")));
  let cs = read(base.cs), ar = read(base.ar), od = read(base.od), hp = read(base.hp);

  if (mods.includes("HR")) {
    cs = Math.min(cs * 1.3, 10);
    ar = Math.min(ar * 1.4, 10);
    od = Math.min(od * 1.4, 10);
    hp = Math.min(hp * 1.4, 10);
  }
  if (mods.includes("EZ")) {
    cs *= 0.5; ar *= 0.5; od *= 0.5; hp *= 0.5;
  }
  if (mods.includes("RE")) {
    if (mods.includes("EZ")) ar = ar * 2 - 0.5;
    ar -= 0.5 + (rate - 1);
    cs *= 0.5; od *= 0.5; hp *= 0.5;
  }

  // Speed changes the effective AR (approach time) and OD (300 hit window).
  if (rate !== 1) {
    const preempt = (ar < 5 ? 1800 - 120 * ar : 1200 - 150 * (ar - 5)) / rate;
    ar = preempt > 1200 ? (1800 - preempt) / 120 : 5 + (1200 - preempt) / 150;
    const precise = mods.includes("PR");
    const middle = precise ? 55 : 75, step = precise ? 6 : 5;
    od = 5 - ((middle + step * (5 - od)) / rate - middle) / step;
  }

  const show = (v: number) => (Number.isFinite(v) ? String(Math.round(v * 100) / 100) : "");
  return { cs: show(cs), ar: show(ar), od: show(od), hp: show(hp) };
}
