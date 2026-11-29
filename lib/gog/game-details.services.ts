// lib/gog/game-details.services.ts
import type { OwnedGame } from "@/lib/types";

export async function fetchGogTokenGames(
  headers: Readonly<Record<string, string>>,
  nowIso: string
): Promise<OwnedGame[]> {
  try {
    const libraryRes = await fetch("https://embed.gog.com/user/data/games", {
      headers,
      next: { revalidate: 300 },
    });
    if (!libraryRes.ok) return [];
    const data = (await libraryRes.json()) as { readonly owned?: readonly number[] };
    const ownedIds = Array.isArray(data?.owned) ? data.owned : [];
    return ownedIds.slice(0, 50).map((id) => ({
      appId: id,
      name: `Jeu GOG #${id}`,
      headerImg: `https://images.gog-statics.com/products/${id}/header.jpg`,
      platform: "gog",
      totalAchievements: 0,
      unlockedCount: 0,
      addedAt: nowIso,
      source: "manual",
    }));
  } catch (err: unknown) {
    if (err instanceof Error) return [];
    return [];
  }
}
