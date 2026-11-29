// __tests__/lib/gog/game-details.services.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  initDatabase,
  setDbForTesting,
} from "@/lib/db";
import {
  fetchGogTokenGames,
} from "@/lib/gog/game-details.services";
import { jsonResponse } from "../../helpers/responses";

describe("GOG game details service", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    setDbForTesting(initDatabase(":memory:"));
  });


  it("returns empty array when token games request fails", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      jsonResponse({ error: "unauthorized" }, 401)
    );
    const games = await fetchGogTokenGames({}, "2026-10-18T10:00:00.000Z");
    expect(games).toEqual([]);
  });
});
