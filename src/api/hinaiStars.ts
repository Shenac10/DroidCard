// Star rating with mods, from Hinai's rosu-pp endpoint (osu!standard model, not osu!droid's).
export function toHinaiMods(mods: string[]): string {
  const has = (m: string) => mods.includes(m);
  const list: string[] = [];
  if (has("HR")) list.push("HR");
  else if (has("EZ")) list.push("EZ");
  if (has("DT") || has("NC")) list.push("DT");
  else if (has("HT")) list.push("HT");
  if (has("HD")) list.push("HD");
  if (has("FL")) list.push("FL");
  return list.join("");
}

export async function getStarRating(beatmapId: number, mods: string, signal?: AbortSignal): Promise<number> {
  const response = await fetch(
    `https://mirror.hinamizawa.ai/v3/osu/pp/${beatmapId}/attributes?mods=${mods}&mode=0`,
    { signal },
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const stars = data?.difficulty_attributes?.star_rating;
  if (typeof stars !== "number") throw new Error("star_rating");
  return stars;
}
