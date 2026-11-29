// components/game-header/GameStoreLink.tsx

import { ExternalLink, Gamepad2 } from "lucide-react";
import type { GameDetails } from "@/lib/types";
import { isManualGameId } from "@/lib/game/manual-game";

/** Links the game to its Steam store page; a game added by hand has none. */
export function GameStoreLink({ game }: { game: GameDetails }) {
  if (isManualGameId(game.id)) return null;
  return (
    <div className="mt-4 flex pt-4 border-t border-edge">
      <a
        href={`https://store.steampowered.com/app/${game.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 rounded-control border border-edge bg-ink/40 px-3 py-1.5 text-sm text-paper transition hover:border-seam hover:bg-edge"
      >
        <Gamepad2 className="h-3.5 w-3.5 text-dust" />
        Magasin Steam
        <ExternalLink className="h-3 w-3 text-faint" aria-hidden />
      </a>
    </div>
  );
}
