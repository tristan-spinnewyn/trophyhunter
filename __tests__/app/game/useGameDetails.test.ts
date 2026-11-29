// @vitest-environment jsdom
// __tests__/app/game/useGameDetails.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useGameDetails } from "@/app/game/[id]/hooks/useGameDetails";
import type { OwnedGame } from "@/lib/types";
import { jsonResponse } from "../../helpers/responses";

const details = { id: 620, name: "Portal 2", headerImg: "https://cdn/p2.jpg" };

function server(routes: Record<string, unknown>) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    const key = Object.keys(routes).find((k) => url.startsWith(k));
    if (!key) return jsonResponse({}, 404);
    const value = routes[key];
    return value instanceof Response ? value : jsonResponse(value);
  });
}

const params = (overrides: Partial<Parameters<typeof useGameDetails>[0]> = {}) => ({
  appId: 620, activePlatform: "steam" as const, upsertOwnedGameInMemoryAndDb: vi.fn().mockResolvedValue(undefined), ...overrides,
});

describe("useGameDetails", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("rejects an invalid app id", async () => {
    const { result } = renderHook(() => useGameDetails(params({ appId: NaN })));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe("Identifiant de jeu invalide.");
  });

  it("loads the details only, without any achievement progress or sync", async () => {
    const fetchSpy = server({ "/api/game/620": details });
    const { result } = renderHook(() => useGameDetails(params()));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.game?.name).toBe("Portal 2");
    expect(fetchSpy.mock.calls.map((c) => String(c[0]))).toEqual(["/api/game/620?platform=steam"]);
  });

  it("replaces a placeholder cover of the owned game with the store one", async () => {
    const owned = { appId: 620, name: "Portal 2", headerImg: "https://images.unsplash.com/x", platform: "steam", totalAchievements: 0, unlockedCount: 0, addedAt: "x" } as OwnedGame;
    server({ "/api/game/620": details });
    const p = params({ owned });
    const { result } = renderHook(() => useGameDetails(p));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(p.upsertOwnedGameInMemoryAndDb).toHaveBeenCalledWith({ ...owned, headerImg: "https://cdn/p2.jpg" });
  });

  it("leaves the owned game alone when its cover is already real", async () => {
    const owned = { appId: 620, name: "Portal 2", headerImg: "https://cdn/own.jpg", platform: "steam", totalAchievements: 0, unlockedCount: 0, addedAt: "x" } as OwnedGame;
    server({ "/api/game/620": details });
    const p = params({ owned });
    const { result } = renderHook(() => useGameDetails(p));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(p.upsertOwnedGameInMemoryAndDb).not.toHaveBeenCalled();
  });

  it("shows the loading error", async () => {
    server({ "/api/game/620": jsonResponse({}, 500) });
    const { result } = renderHook(() => useGameDetails(params()));
    await waitFor(() => expect(result.current.error).toBe("Impossible de charger le jeu."));
  });
});
