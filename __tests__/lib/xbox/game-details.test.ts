// __tests__/lib/xbox/game-details.test.ts

import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  initDatabase,
  setDbForTesting,
} from "@/lib/db";
import {
  fetchXboxTitleAchievements,
  enrichXboxGamesTotals,
} from "@/lib/xbox/game-details";
import { jsonResponse } from "../../helpers/responses";

describe("lib/xbox/game-details", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    setDbForTesting(initDatabase(":memory:"));
  });

  it("fetches title achievements and totalCount from OpenXBL pagingInfo", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse({
        content: {
          achievements: [{ id: "1", name: "First Step", progressState: "Achieved" }],
          pagingInfo: { totalRecords: 82 },
        },
        code: 200,
      })
    );

    const res = await fetchXboxTitleAchievements("2533274798129181", 1715559203, {
      "X-Authorization": "key",
    });
    expect(res.totalCount).toBe(82);
    expect(res.items).toHaveLength(1);
  });

  it("enriches Xbox games with the achievement total OpenXBL reports", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(jsonResponse({ achievements: [], pagingInfo: { totalRecords: 82 } }));

    const games = [
      {
        appId: 1715559203,
        name: "Starfield",
        headerImg: "",
        platform: "xbox" as const,
        totalAchievements: 0,
        unlockedCount: 1,
        addedAt: "2026-10-18T00:00:00.000Z",
      },
    ];
    const rawTitles = [
      {
        titleId: "1715559203",
        name: "Starfield",
        achievement: { currentAchievements: 1, totalAchievements: 0 },
      },
    ];

    await enrichXboxGamesTotals(games, rawTitles, "2533274798129181", { "X-Authorization": "k" });
    expect(games[0].totalAchievements).toBe(82);
  });
});
