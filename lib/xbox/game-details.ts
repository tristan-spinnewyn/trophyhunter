// lib/xbox/game-details.ts

import type { OwnedGame } from "@/lib/types";
import type { OpenXblAchievementItem, OpenXblTitle, OpenXblTitleAchievementsPayload } from "./types";
import { unwrapOpenXblPayload } from "./openxbl";

export async function fetchXboxTitleAchievements(
  xuid: string,
  titleId: string | number,
  headers: Record<string, string>
): Promise<{ items: readonly OpenXblAchievementItem[]; totalCount: number }> {
  const encodedTitle = encodeURIComponent(String(titleId));
  const urls = [
    ...(xuid && /^\d{12,22}$/.test(xuid)
      ? [`https://api.xbl.io/v2/achievements/player/${encodeURIComponent(xuid)}/${encodedTitle}?maxItems=200`]
      : []),
    `https://api.xbl.io/v2/achievements/title/${encodedTitle}?maxItems=200`,
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers, next: { revalidate: 120 } });
      if (!res.ok) continue;
      const payload = unwrapOpenXblPayload<OpenXblTitleAchievementsPayload>(await res.json());
      const items = Array.isArray(payload?.achievements) ? payload.achievements : [];
      const totalCount = payload?.pagingInfo?.totalRecords || items.length;
      if (totalCount > 0 || items.length > 0) return { items, totalCount: Math.max(totalCount, items.length) };
    } catch (err: unknown) {
      if (err instanceof Error) continue;
    }
  }
  return { items: [], totalCount: 0 };
}

export async function enrichXboxGamesTotals(
  games: OwnedGame[],
  rawTitles: readonly OpenXblTitle[],
  xuid: string,
  headers: Record<string, string>
): Promise<void> {
  const targets = games.filter((_, idx) => !(rawTitles[idx]?.achievement?.totalAchievements));
  await Promise.all(
    targets.slice(0, 15).map(async (game) => {
      const { totalCount } = await fetchXboxTitleAchievements(xuid, game.appId, headers);
      if (totalCount > (game.unlockedCount || 0)) game.totalAchievements = totalCount;
    })
  );
}
