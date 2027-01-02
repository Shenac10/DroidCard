/**
 * The server only keeps the last 50 plays, so every one seen is saved in this browser and
 * merged back in. Repeats of a map are separate plays because their dates differ.
 */
export function rememberPlays<T>(uid: number, latest: T[]): T[] {
  const key = `droidcard:plays:${uid}`
  const idOf = (play: T) => {
    const raw = play as Record<string, unknown>
    return `${raw.MapHash}:${raw.MapScore}:${raw.PlayedDate}`
  }
  let saved: T[] = []
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(parsed)) saved = parsed as T[]
  } catch { /* storage unavailable or damaged: keep only what the server sent */ }
  const fresh = new Set(latest.map(idOf))
  const all = [...latest, ...saved.filter((play) => !fresh.has(idOf(play)))].slice(0, 3000)
  try {
    localStorage.setItem(key, JSON.stringify(all))
  } catch { /* storage full or blocked */ }
  return all
}
