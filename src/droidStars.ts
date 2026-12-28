// osu!droid star rating, computed in the browser with Rian8337's port of the osu!droid difficulty calculator.
import { BeatmapDecoder, Modes, ModCustomSpeed, ModUtil } from "@rian8337/osu-base";
import { DroidDifficultyCalculator } from "@rian8337/osu-difficulty-calculator";

const DROID_MODS = ["EZ", "RE", "HD", "HR", "DT", "NC", "HT", "FL", "PR", "RX", "AP", "TC", "V2"];

export function calculateDroidStars(osuFile: string, mods: string[], customSpeed: number): number {
  const map = ModUtil.pcStringToMods(mods.filter(m => DROID_MODS.includes(m)).join(""));
  if (customSpeed !== 1) map.set(new ModCustomSpeed(customSpeed));
  const beatmap = new BeatmapDecoder().decode(osuFile, Modes.Droid, false).result;
  return new DroidDifficultyCalculator().calculate(beatmap, map).starRating;
}

export async function fetchOsuFile(beatmapId: number, signal?: AbortSignal): Promise<string> {
  const response = await fetch(`https://mirror.hinamizawa.ai/v3/osu/beatmaps/osu/${beatmapId}`, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const text = await response.text();
  if (!text.includes("[HitObjects]")) throw new Error(".osu");
  return text;
}
