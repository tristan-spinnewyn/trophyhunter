// __tests__/api/general/game_search.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "@/app/api/game/[id]/route";
import { jsonResponse } from "../../helpers/responses";

describe("GET /api/game/[id] External Resolution", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("searches Steam by name when non-Steam appId is provided", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(jsonResponse({}))
      .mockResolvedValueOnce(jsonResponse({ items: [{ id: 504230, name: "Celeste" }] }))
      .mockResolvedValueOnce(jsonResponse({
        "504230": {
          data: {
            name: "Celeste",
            header_image: "https://cdn.example.com/celeste.jpg",
            developers: ["Extremely OK Games"],
          },
        },
      }));

    const req = new Request("http://localhost:3000/api/game/99999999?name=Celeste&platform=epic");
    const res = await GET(req, { params: Promise.resolve({ id: "99999999" }) });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data).toMatchObject({
      id: 99999999,
      name: "Celeste",
      headerImg: "https://cdn.example.com/celeste.jpg",
      developers: ["Extremely OK Games"],
    });
  });

  it("supports fast mode with direct smart title matching", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce(jsonResponse({
      items: [
        { id: 111111, name: "Hades Soundtrack" },
        { id: 1145360, name: "Hades", tiny_image: "https://cdn.example.com/tiny.jpg" },
      ],
    }));

    const req = new Request("http://localhost:3000/api/game/88888888?name=Hades%20Edition&platform=epic&fast=1");
    const res = await GET(req, { params: Promise.resolve({ id: "88888888" }) });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data).toMatchObject({ id: 88888888, name: "Hades Edition", headerImg: "https://cdn.example.com/tiny.jpg" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
