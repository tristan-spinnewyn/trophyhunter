// app/game/[id]/hooks/useGameDetails.ts
"use client";
import { useState, useEffect } from "react";
import type { GameDetails, OwnedGame, PlatformType } from "@/lib/types";
import { isUnsplashPlaceholder } from "@/lib/epic/game-metadata";
import { fetchGameDetailsApi } from "./fetchGameData";

export interface UseGameDetailsParams {
  appId: number;
  owned?: OwnedGame;
  activePlatform: PlatformType;
  upsertOwnedGameInMemoryAndDb: (game: OwnedGame) => Promise<void>;
}

/** Loads the store details of the page's game, and gives an owned game the store cover when it only had a placeholder. */
export function useGameDetails({ appId, owned, activePlatform, upsertOwnedGameInMemoryAndDb }: UseGameDetailsParams) {
  const [game, setGame] = useState<GameDetails | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isNaN(appId)) {
      setError("Identifiant de jeu invalide.");
      setIsLoading(false);
      return;
    }
    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    async function fetchData() {
      try {
        const data = await fetchGameDetailsApi(appId, owned?.name, owned?.platform ?? activePlatform);
        if (isCancelled) return;
        setGame(data);

        if (owned && isUnsplashPlaceholder(owned.headerImg) && data.headerImg) {
          await upsertOwnedGameInMemoryAndDb({ ...owned, headerImg: data.headerImg });
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Erreur lors du chargement.";
        if (!isCancelled) setError(message);
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    fetchData();
    return () => { isCancelled = true; };
  }, [appId, activePlatform, owned?.name]);

  return { game, isLoading, error };
}
