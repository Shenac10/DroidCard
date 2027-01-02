import { rememberPlays } from "../playStore";

const API_BASE = "https://new.osudroid.moe/api2/frontend";

export function getAvatarUrl(userId: number, size: 128 | 256 | 0 = 128): string {
  return `${API_BASE}/avatar/userid/${userId}?size=${size}`;
}

// ─── Tipos ─────────────────────────────────────────────

export interface OsuDroidProfile {
  UserId: number;
  Username: string;
  GlobalRank: number;
  CountryRank: number;
  OverallScore: number;
  OverallPP: number;
  OverallPlaycount: number;
  OverallAccuracy: number;
  Registered?: string;
  LastLogin?: string;
  Region?: string;
  Supporter?: number;
  CoreDeveloper?: number;
  Developer?: number;
  Contributor?: number;
  BannerHash?: string;
  Top50Plays?: unknown[];
  /** Last 50 plays, repeats of the same map included. */
  Last50Scores?: unknown[];
}

export interface OsuDroidScore {
  id: number;
  uid: number;
  username: string;
  filename: string;
  score: number;
  combo: number;
  mark: string;
  mode: number;
  mods: unknown | null;
  accuracy: number;
  perfect: number | null;
  geki: number | null;
  good: number | null;
  katu: number | null;
  bad: number | null;
  miss: number | null;
  sliderHeadHit: number | null;
  sliderTickHit: number | null;
  sliderRepeatHit: number | null;
  sliderEndHit: number | null;
  date: number;
  hash: string;
  pp: number;
  ppMultiplier: number;
  /** Set on recent plays, so that identical repeats stay separate rows. */
  recentKey?: string;
}

// ─── Top DPP ───────────────────────────────────────────

/**
 * The best-score and best-DPP plays of a map can share the same ScoreId, so the id alone does not
 * identify a play. The score value tells them apart.
 */
export function playKey(play: Pick<OsuDroidScore, "id" | "score" | "recentKey">): string {
  return play.recentKey ?? `${play.id}:${play.score}`;
}

function readNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function readMods(raw: unknown): OsuDroidMod[] {
  let value = raw;
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return []; }
  }
  return Array.isArray(value) ? (value as OsuDroidMod[]) : [];
}

/**
 * Top DPP plays from the profile, in score-search shape (accuracy 0..1, date in seconds).
 * score-search may only list the highest score play of a map, so both sources are needed.
 */
export function topPlaysToScores(profile: OsuDroidProfile): OsuDroidScore[] {
  return profilePlays(profile, profile.Top50Plays)
    .filter(score => score.id > 0 && score.hash !== "")
    .sort((a, b) => b.pp - a.pp);
}

/** Every recent play, newest first. Repeats of a map are kept. */
export function recentPlaysToScores(profile: OsuDroidProfile): OsuDroidScore[] {
  return profilePlays(profile, profile.Last50Scores)
    .filter(score => score.hash !== "")
    .map((score, index) => ({ ...score, recentKey: `r${index}:${score.id}:${score.score}` }))
    .sort((a, b) => b.date - a.date);
}

function profilePlays(profile: OsuDroidProfile, list: unknown[] | undefined): OsuDroidScore[] {
  const plays = (list ?? []) as Record<string, unknown>[];
  return plays
    .map((play): OsuDroidScore => {
      const accuracy = readNumber(play.MapAccuracy) ?? 0;
      return {
        id: readNumber(play.ScoreId) ?? 0,
        uid: profile.UserId,
        username: profile.Username,
        filename: String(play.Filename ?? ""),
        score: readNumber(play.MapScore) ?? 0,
        combo: readNumber(play.MapCombo) ?? 0,
        mark: String(play.MapRank ?? "").toUpperCase(),
        mode: 0,
        mods: play.Mods == null ? null : readMods(play.Mods),
        accuracy: accuracy > 1 ? accuracy / 100 : accuracy,
        perfect: readNumber(play.MapPerfect),
        geki: readNumber(play.MapGeki),
        good: readNumber(play.MapGood),
        katu: readNumber(play.MapKatu),
        bad: readNumber(play.MapBad),
        miss: readNumber(play.MapMiss),
        sliderHeadHit: readNumber(play.SliderHeadHit),
        sliderTickHit: readNumber(play.SliderTickHit),
        sliderRepeatHit: readNumber(play.SliderRepeatHit),
        sliderEndHit: readNumber(play.SliderEndHit),
        date: Math.floor((Date.parse(String(play.PlayedDate ?? "")) || 0) / 1000),
        hash: String(play.MapHash ?? ""),
        pp: readNumber(play.MapPP) ?? 0,
        ppMultiplier: 1,
      };
    });
}

export type ScoreOrder = "sid" | "date" | "score" | "pp";

export interface ScoreSearchOptions {
  uid?: number;
  username?: string;
  hash?: string;
  order?: ScoreOrder;
  page?: number;
}

// ─── Errores ───────────────────────────────────────────

async function request<T>(url: string): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url);
  } catch {
    throw new Error(
      "No se pudo conectar con osu!droid. Comprueba tu conexión."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Error de osu!droid: HTTP ${response.status}`
    );
  }

  try {
    return await response.json() as T;
  } catch {
    throw new Error("La API devolvió una respuesta inválida.");
  }
}

// ─── Perfiles ──────────────────────────────────────────

export async function getProfileByUid(
  uid: number
): Promise<OsuDroidProfile> {
  if (!Number.isSafeInteger(uid) || uid <= 0) {
    throw new Error("El UID debe ser un número entero positivo.");
  }

  const profile = await request<OsuDroidProfile>(
    `${API_BASE}/profile-uid/${uid}`
  );
  return { ...profile, Last50Scores: rememberPlays(uid, profile.Last50Scores ?? []) };
}

export async function getProfileByUsername(
  username: string
): Promise<OsuDroidProfile> {
  const name = username.trim();

  if (!name) {
    throw new Error("Introduce un nombre de jugador.");
  }

  const profile = await request<OsuDroidProfile>(
    `${API_BASE}/profile-username/${encodeURIComponent(name)}`
  );

  return getProfileByUid(profile.UserId);
}

// ─── Scores ────────────────────────────────────────────

export async function getScores(
  options: ScoreSearchOptions
): Promise<OsuDroidScore[]> {
  if (
    options.uid === undefined &&
    !options.username?.trim() &&
    !options.hash?.trim()
  ) {
    throw new Error(
      "Debes indicar un UID, nombre de jugador o hash."
    );
  }

  const params = new URLSearchParams();

  if (options.uid !== undefined) {
    params.set("uid", String(options.uid));
  }

  if (options.username?.trim()) {
    params.set("username", options.username.trim());
  }

  if (options.hash?.trim()) {
    params.set("hash", options.hash.trim());
  }

  params.set("order", options.order ?? "date");
  params.set("page", String(options.page ?? 0));

  const scores = await request<OsuDroidScore[]>(
    `${API_BASE}/score-search?${params.toString()}`
  );

  if (!Array.isArray(scores)) {
    throw new Error("La API devolvió una lista de scores inválida.");
  }

  return scores;
}


// ─── Mods de una puntuación ────────────────────────────

const GAME_API_BASE = "https://new.osudroid.moe/api2/game";

export interface OsuDroidMod {
  acronym: string;
  settings?: {
    rateMultiplier?: number;
    [key: string]: unknown;
  };
}

interface LeaderboardPlay {
  ScoreId: number;
  Username: string;
  Mods?: OsuDroidMod[] | null;
}

interface BeatmapLeaderboard {
  Top50Plays?: LeaderboardPlay[];
  PersonalBest?: LeaderboardPlay | null;
}

export async function getModsForScore(
  hash: string,
  scoreId: number,
  uid?: number
): Promise<OsuDroidMod[] | null> {
  if (!/^[a-f\d]{32}$/i.test(hash)) {
    throw new Error("El hash del mapa no es válido.");
  }

  if (!Number.isSafeInteger(scoreId) || scoreId <= 0) {
    throw new Error("El ID de la puntuación no es válido.");
  }

  const params = new URLSearchParams({ hash });
  if (uid !== undefined && Number.isSafeInteger(uid) && uid > 0) {
    params.set("uid", String(uid));
  }

  const leaderboard = await request<BeatmapLeaderboard>(
    `${GAME_API_BASE}/leaderboard/?${params.toString()}`
  );

  const plays = leaderboard.Top50Plays ?? [];
  const match =
    plays.find(play => play.ScoreId === scoreId) ??
    (leaderboard.PersonalBest?.ScoreId === scoreId
      ? leaderboard.PersonalBest
      : null);

  if (!match || !Array.isArray(match.Mods)) {
    return null;
  }

  return match.Mods;
}
