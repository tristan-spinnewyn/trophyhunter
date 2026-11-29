// @vitest-environment jsdom
// __tests__/app/game/GameClientLoading.test.tsx
import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { GameClientLoading } from "@/app/game/[id]/components/GameClientLoading";

describe("GameClientLoading", () => {
  afterEach(cleanup);

  it("says the game is loading, without mentioning achievements", () => {
    render(<GameClientLoading />);

    expect(screen.getByRole("heading", { name: "Chargement du jeu…" })).toBeTruthy();
    expect(screen.queryByText(/succès/)).toBeNull();
  });
});
