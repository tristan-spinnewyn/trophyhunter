// __tests__/api/general/game.test.ts

import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "@/app/api/game/[id]/route";
import { manualGameId } from "@/lib/game/manual-game";
import { jsonResponse } from "../../helpers/responses";
import { requestUrl } from "../../helpers/networkGuard";

describe("GET /api/game/[id] - Store HTML & Xbox", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.OPENXBL_API_KEY;
  });

  it("describes a game added by hand without calling any store", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const id = String(manualGameId("Mario Kart 8"));

    const res = await GET(new Request(`http://localhost:3000/api/game/${id}?name=Mario%20Kart%208&platform=switch`), { params: Promise.resolve({ id }) });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: Number(id), name: "Mario Kart 8", headerImg: "" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects invalid non-numeric app IDs", async () => {
    const req = new Request("http://localhost:3000/api/game/abc");
    const params = Promise.resolve({ id: "abc" });
    const res = await GET(req, { params });
    expect(res.status).toBe(400);
  });

  it("returns the store details without fetching any achievement", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(jsonResponse({
      "367520": {
        data: {
          name: "Hollow Knight",
          header_image: "https://cdn.example.com/hk.jpg",
          short_description: "Metroidvania in Hallownest",
          developers: ["Team Cherry"],
          publishers: ["Team Cherry"],
        },
      },
    }));

    const res = await GET(new Request("http://localhost:3000/api/game/367520"), { params: Promise.resolve({ id: "367520" }) });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      id: 367520,
      name: "Hollow Knight",
      headerImg: "https://cdn.example.com/hk.jpg",
      shortDesc: "Metroidvania in Hallownest",
      developers: ["Team Cherry"],
      publishers: ["Team Cherry"],
    });
    const urls = fetchSpy.mock.calls.map(([input]) => requestUrl(input));
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain("store.steampowered.com/api/appdetails");
  });

  it("asks no platform for achievements, whatever the platform", async () => {
    process.env.OPENXBL_API_KEY = "test-xbl-key";
    const fetchSpy = vi.spyOn(global, "fetch").mockImplementation(async () => jsonResponse(null, 404));

    const res = await GET(new Request("http://localhost:3000/api/game/1715559203?platform=xbox&name=Halo"), { params: Promise.resolve({ id: "1715559203" }) });

    expect(await res.json()).not.toHaveProperty("achievements");
    const hosts = fetchSpy.mock.calls.map(([input]) => new URL(requestUrl(input)).hostname);
    expect(hosts).not.toContain("api.xbl.io");
    expect(hosts).not.toContain("steamcommunity.com");
  });
});
