// app/game/[id]/GameClientPage.tsx
"use client";

import { useRouter } from "next/navigation";
import GameHeader from "@/components/game-header/GameHeader";
import { useGameClientController } from "./hooks/useGameClientController";
import { GameClientLoading } from "./components/GameClientLoading";
import { GameClientError } from "./components/GameClientError";
import { GameSeriesSection } from "@/components/series/GameSeriesSection";

export default function GameClientPage({ id }: { id: string }) {
  const router = useRouter();
  const c = useGameClientController(id);

  if (c.isLoading) return <GameClientLoading />;
  if (c.error || !c.game) return <GameClientError error={c.error} />;

  return (
    <div className="space-y-10">
      <GameHeader
        game={c.game}
        platform={c.activePlatform}
        isFavorite={c.favorites.includes(c.game.id)}
        onToggleFavorite={c.handleToggleFavorite}
        isOwned={c.ownedGames.some((g) => g.appId === c.game?.id)}
        onToggleOwned={c.handleToggleOwned}
        gameStatus={c.owned?.status}
        onChangeGameStatus={c.handleChangeGameStatus}
        completedAt={c.owned?.completedAt}
        onChangeCompletedAt={c.handleChangeCompletedAt}
        rating={c.owned?.rating}
        review={c.owned?.review}
        onSaveReview={c.handleSaveReview}
        resumeNote={c.owned?.resumeNote}
        onSaveResumeNote={c.handleSaveResumeNote}
        onBackToLibrary={() => router.push("/")}
        playtimeHours={c.owned?.playtimeHours}
        onChangePlaytime={c.handleChangePlaytime}
      />

      {c.gameSeries && (
        <GameSeriesSection
          series={c.gameSeries}
          wishlistIds={c.wishlistIds}
          onWish={c.handleWishForSeriesGame}
          onOpenGame={(appId) => router.push(`/game/${appId}`)}
        />
      )}
    </div>
  );
}
