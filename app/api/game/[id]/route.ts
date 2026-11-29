// app/api/game/[id]/route.ts

import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { anonymousRateLimitResponse } from "@/lib/security/anonymous-rate-limit";
import { getSteamGameDetails } from "@/lib/steam/game-details";
import { isManualGameId, manualGameDetails } from "@/lib/game/manual-game";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const appId = id?.trim();

  if (!appId || !/^\d+$/.test(appId)) {
    return NextResponse.json({ error: "AppID Steam invalide." }, { status: 400 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const nameParam = searchParams.get("name")?.trim();
    const fastMode = searchParams.get("fast") === "1";

    let authUser = null;
    try {
      authUser = await getAuthenticatedUser();
    } catch (authErr: unknown) {
      if (authErr instanceof Error) authUser = null;
    }
    const rateLimited = anonymousRateLimitResponse(request, Boolean(authUser));
    if (rateLimited) return rateLimited;

    const numericAppId = parseInt(appId, 10);
    // A game added by hand has no store page: its details come from its name alone.
    if (isManualGameId(numericAppId)) {
      return NextResponse.json(manualGameDetails(numericAppId, nameParam || `Jeu #${numericAppId}`));
    }

    return NextResponse.json(await getSteamGameDetails({ appId, nameParam, fastMode }));
  } catch (error: unknown) {
    console.error("Game API error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les données du jeu." },
      { status: 500 }
    );
  }
}
