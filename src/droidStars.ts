// osu!droid star rating, computed in the browser with Rian8337's port of the osu!droid difficulty calculator.
import { Accuracy, BeatmapDecoder, Modes, ModCustomSpeed, ModUtil } from "@rian8337/osu-base";
import { DroidDifficultyCalculator, DroidPerformanceCalculator } from "@rian8337/osu-difficulty-calculator";

const DROID_MODS = ["EZ", "RE", "HD", "HR", "DT", "NC", "HT", "FL", "PR", "RX", "AP", "TC", "V2"];

function load(osuFile: string, mods: string[], customSpeed: number) {
  const map = ModUtil.pcStringToMods(mods.filter(m => DROID_MODS.includes(m)).join(""));
  if (customSpeed !== 1) map.set(new ModCustomSpeed(customSpeed));
  const beatmap = new BeatmapDecoder().decode(osuFile, Modes.Droid, false).result;
  return { beatmap, map };
}

export function calculateDroidStars(osuFile: string, mods: string[], customSpeed: number): number {
  const { beatmap, map } = load(osuFile, mods, customSpeed);
  return new DroidDifficultyCalculator().calculate(beatmap, map).starRating;
}

export function getMapMaxCombo(osuFile: string): number {
  return load(osuFile, [], 1).beatmap.maxCombo;
}

// DPP of the same play as a full combo: every miss becomes a 300 and the 100s and 50s stay.
export function calculateFcPp(
  osuFile: string,
  mods: string[],
  customSpeed: number,
  hits: { n300: number; n100: number; n50: number; nmiss: number },
): number {
  const { beatmap, map } = load(osuFile, mods, customSpeed);
  const attributes = new DroidDifficultyCalculator().calculate(beatmap, map);
  return new DroidPerformanceCalculator(attributes).calculate({
    combo: beatmap.maxCombo,
    accPercent: new Accuracy({ n300: hits.n300 + hits.nmiss, n100: hits.n100, n50: hits.n50, nmiss: 0 }),
  }).total;
}

export async function fetchOsuFile(beatmapId: number, signal?: AbortSignal): Promise<string> {
  const response = await fetch(`https://mirror.hinamizawa.ai/v3/osu/beatmaps/osu/${beatmapId}`, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const text = await response.text();
  if (!text.includes("[HitObjects]")) throw new Error(".osu");
  return text;
}
