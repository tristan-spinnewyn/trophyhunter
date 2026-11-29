// app/game/[id]/hooks/useGameClientController.ts
"use client";

import { useUserData } from "@/context/UserDataContext";
import type { PlatformType } from "@/lib/types";
import { useGameDetails } from "./useGameDetails";
import { useGameOwnershipToggles } from "./useGameOwnershipToggles";
import { useGameReview } from "./useGameReview";
import { useGameResumeNote } from "./useGameResumeNote";
import { useGameSeries } from "@/components/series/useGameSeries";

export function useGameClientController(id: string) {
  const appId = parseInt(id, 10);
  const {
    currentUser, ownedGames,
    favorites, setFavorites, upsertOwnedGameInMemoryAndDb, setOwnedGames, wishlistIds, setWishlistIds,
  } = useUserData();

  const owned = ownedGames.find((g) => g.appId === appId);
  const activePlatform: PlatformType = (owned?.platform as PlatformType) || "steam";

  const details = useGameDetails({ appId, owned, activePlatform, upsertOwnedGameInMemoryAndDb });

  const ownership = useGameOwnershipToggles({
    game: details.game, activePlatform, currentUser, favorites, setFavorites,
    ownedGames, upsertOwnedGameInMemoryAndDb,
  });

  const review = useGameReview({ owned, currentUser, setOwnedGames });
  const resumeNote = useGameResumeNote({ owned, currentUser, setOwnedGames });

  const series = useGameSeries(
    owned ? { platform: owned.platform, appId: owned.appId } : undefined,
    Boolean(currentUser),
    (wishedId) => setWishlistIds((prev) => (prev.includes(wishedId) ? prev : [...prev, wishedId]))
  );

  return {
    appId, owned, activePlatform, favorites, ownedGames, wishlistIds,
    gameSeries: series.series, handleWishForSeriesGame: series.wishFor,
    ...details,
    ...ownership,
    ...review,
    ...resumeNote,
  };
}
