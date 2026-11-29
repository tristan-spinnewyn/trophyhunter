// __tests__/helpers/gameFixtures.ts
import type { GameDetails, OwnedGame } from "@/lib/types";

export function makeOwnedGame(overrides: Partial<OwnedGame> = {}): OwnedGame {
  return {
    appId: 620,
    name: "Portal 2",
    headerImg: "https://example.test/portal2.jpg",
    platform: "steam",
    totalAchievements: 10,
    unlockedCount: 4,
    addedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

export function makeGameDetails(overrides: Partial<GameDetails> = {}): GameDetails {
  return {
    id: 620,
    name: "Portal 2",
    headerImg: "https://example.test/portal2.jpg",
    ...overrides,
  };
}
