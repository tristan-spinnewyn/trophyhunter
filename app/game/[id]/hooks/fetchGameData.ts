// app/game/[id]/hooks/fetchGameData.ts

import type { GameDetails, PlatformType } from "@/lib/types";

export async function fetchGameDetailsApi(
  appId: number,
  name?: string,
  platform?: PlatformType
): Promise<GameDetails> {
  const query = new URLSearchParams();
  if (name) query.set("name", name);
  if (platform) query.set("platform", platform);
  const queryString = query.toString() ? `?${query.toString()}` : "";

  const res = await fetch(`/api/game/${appId}${queryString}`);
  if (!res.ok) {
    throw new Error("Impossible de charger le jeu.");
  }
  return res.json();
}
