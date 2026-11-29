// lib/steam/game-details.ts
import type { GameDetails } from "@/lib/types";
import { searchSteamStoreFallback } from "./store-api";
import type { SteamStoreGameInfo } from "./types";

export interface GetGameDetailsOptions {
  appId: string;
  nameParam?: string | null;
  /** Skips the store page lookup when a name is known, matching the game by name only. */
  fastMode?: boolean;
}

/** Name, cover and credits of a game from the Steam store, matched by name when its id is not a Steam one. */
export async function getSteamGameDetails({
  appId,
  nameParam,
  fastMode = false,
}: GetGameDetailsOptions): Promise<GameDetails> {
  let gameInfo: SteamStoreGameInfo | null | undefined = null;
  let effectiveAppId = appId;
  let matchedSearchImage = "";

  if (!fastMode || !nameParam) {
    const storeData = await fetch(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=french&cc=fr`, {
      headers: { "Accept-Language": "fr-FR,fr;q=0.9" },
      next: { revalidate: 3600 },
    }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    gameInfo = storeData?.[appId]?.data;
  }

  if (!gameInfo && nameParam) {
    const fallback = await searchSteamStoreFallback(nameParam, fastMode);
    if (fallback.matchedAppId) {
      effectiveAppId = fallback.matchedAppId;
      matchedSearchImage = fallback.matchedImage || "";
      if (fallback.gameInfo) gameInfo = fallback.gameInfo;
    }
  }

  return {
    id: parseInt(appId, 10),
    name: gameInfo?.name || nameParam || `Jeu (#${appId})`,
    headerImg:
      gameInfo?.header_image ||
      matchedSearchImage ||
      `https://cdn.akamai.steamstatic.com/steam/apps/${effectiveAppId}/header.jpg`,
    shortDesc: gameInfo?.short_description || "",
    developers: gameInfo?.developers || [],
    publishers: gameInfo?.publishers || [],
  };
}
