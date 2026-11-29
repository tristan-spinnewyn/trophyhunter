// lib/steam/store-api.ts
// HTTP calls to the Steam Web API and store search.
import { cleanTitleForSearch, findBestSteamMatch } from "./game-metadata";
import type { DiscoveredGameData, SteamStoreGameInfo } from "./types";

export async function searchSteamStoreFallback(nameParam: string, fastMode = false): Promise<{
  matchedAppId?: string;
  matchedImage?: string;
  gameInfo?: SteamStoreGameInfo;
}> {
  try {
    const cleanSearchName = cleanTitleForSearch(nameParam);
    const searchRes = await fetch(
      `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(cleanSearchName || nameParam)}&l=french&cc=fr`,
      { headers: { "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8" } }
    );
    if (!searchRes.ok) return {};
    const searchData = await searchRes.json();
    const bestMatch = findBestSteamMatch(searchData?.items || [], cleanSearchName || nameParam) as
      | { id?: number; name?: string; tiny_image?: string }
      | undefined;

    if (!bestMatch?.id) return {};
    const effectiveAppId = String(bestMatch.id);

    if (fastMode) {
      return { matchedAppId: effectiveAppId, matchedImage: bestMatch.tiny_image };
    }

    const storeRes = await fetch(`https://store.steampowered.com/api/appdetails?appids=${effectiveAppId}&l=french&cc=fr`, {
      headers: { "Accept-Language": "fr-FR,fr;q=0.9" },
      next: { revalidate: 3600 },
    }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

    return {
      matchedAppId: effectiveAppId,
      matchedImage: bestMatch.tiny_image,
      gameInfo: storeRes?.[effectiveAppId]?.data,
    };
  } catch {
    return {};
  }
}

export async function fetchOwnedGamesFromSteamApi(
  apiKey: string,
  steamId64: string,
  upsert: (appId: number, data: Partial<DiscoveredGameData>) => void
): Promise<number> {
  if (!apiKey || !steamId64) return 0;
  try {
    const ownedRes = await fetch(
      `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${encodeURIComponent(
        apiKey
      )}&steamid=${encodeURIComponent(
        steamId64
      )}&include_appinfo=1&include_played_free_games=1`,
      { next: { revalidate: 300 } }
    );
    if (!ownedRes.ok) return 0;
    const ownedData = await ownedRes.json();
    const gameList = ownedData?.response?.games;
    if (Array.isArray(gameList)) {
      for (const g of gameList) {
        if (g.appid) {
          upsert(g.appid, {
            name: g.name,
            playtimeHours: g.playtime_forever
              ? Math.round((g.playtime_forever / 60) * 10) / 10
              : 0,
            // Steam reports the last session as Unix seconds, 0 when never played.
            lastPlayed: g.rtime_last_played ? new Date(g.rtime_last_played * 1000).toISOString() : undefined,
          });
        }
      }
      return ownedData.response.game_count || gameList.length;
    }
  } catch {
    // Continue gracefully if Steam API request fails
  }
  return 0;
}

export async function resolveMissingGameNamesViaStore(
  entries: DiscoveredGameData[]
): Promise<void> {
  const missing = entries.filter((g) => !g.name);
  if (missing.length === 0) return;

  await Promise.all(
    missing.map(async (entry) => {
      try {
        const r = await fetch(
          `https://store.steampowered.com/api/appdetails?appids=${entry.appId}&l=french&cc=fr`,
          { next: { revalidate: 86400 } }
        );
        if (r.ok) {
          const d = await r.json();
          const info = d?.[entry.appId]?.data;
          if (info?.name) {
            entry.name = info.name;
          }
          if (info?.achievements?.total && !entry.totalAchievements) {
            entry.totalAchievements = info.achievements.total;
          }
        }
      } catch {
        // Ignore individual store lookup error
      }
    })
  );
}
