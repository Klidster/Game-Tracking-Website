import {
  describe,
  test,
  expect
} from "vitest";

import {
  formatStatus,
  createStars,
  getRating,
  filterGames
} from "./gameLogic";

import type { Game } from "../types/game";


// FORMAT STATUS TESTS

describe("formatStatus", () => {

  test("formats want-to-play correctly", () => {

    expect(
      formatStatus("want-to-play")
    ).toBe("Want to Play");

  });

  test("formats playing correctly", () => {

    expect(
      formatStatus("playing")
    ).toBe("Playing");

  });

  test("formats completed correctly", () => {

    expect(
      formatStatus("completed")
    ).toBe("Completed");

  });

});


// CREATE STARS TESTS

describe("createStars", () => {

  test("creates a five star rating", () => {

    expect(
      createStars(5)
    ).toBe("★★★★★");

  });

  test("creates filled and empty stars", () => {

    expect(
      createStars(3)
    ).toBe("★★★☆☆");

  });

  test("returns nothing when there is no rating", () => {

    expect(
      createStars(null)
    ).toBe("");

  });

  test("creates a one star rating", () => {

    expect(
      createStars(1)
    ).toBe("★☆☆☆☆");

  });

});


// GET RATING TESTS

describe("getRating", () => {

  test("returns rating for a completed game", () => {

    expect(
      getRating("completed", "4")
    ).toBe(4);

  });

  test("does not save rating for a playing game", () => {

    expect(
      getRating("playing", "5")
    ).toBeNull();

  });

  test("does not save rating for a want-to-play game", () => {

    expect(
      getRating("want-to-play", "3")
    ).toBeNull();

  });

  test("returns null when completed game has no rating", () => {

    expect(
      getRating("completed", "")
    ).toBeNull();

  });

  test("rejects ratings below one", () => {

    expect(
      getRating("completed", "0")
    ).toBeNull();

  });

  test("rejects negative ratings", () => {

    expect(
      getRating("completed", "-1")
    ).toBeNull();

  });

  test("rejects ratings above five", () => {

    expect(
      getRating("completed", "6")
    ).toBeNull();

  });

  test("rejects decimal ratings", () => {

    expect(
      getRating("completed", "2.5")
    ).toBeNull();

  });

  test("rejects non-numeric ratings", () => {

    expect(
      getRating("completed", "invalid")
    ).toBeNull();

  });

  test("accepts the minimum valid rating", () => {

    expect(
      getRating("completed", "1")
    ).toBe(1);

  });

  test("accepts the maximum valid rating", () => {

    expect(
      getRating("completed", "5")
    ).toBe(5);

  });

});


// FILTER GAMES TESTS

describe("filterGames", () => {

  const games: Game[] = [

    {
      id: 1,
      user_id: "test-user",
      name: "Elden Ring",
      status: "completed",
      rating: 5,
      note: null,
      created_at: "2026-01-01T00:00:00Z"
    },

    {
      id: 2,
      user_id: "test-user",
      name: "Bloodborne",
      status: "playing",
      rating: null,
      note: null,
      created_at: "2026-01-02T00:00:00Z"
    },

    {
      id: 3,
      user_id: "test-user",
      name: "Sekiro",
      status: "completed",
      rating: 5,
      note: null,
      created_at: "2026-01-03T00:00:00Z"
    },

    {
      id: 4,
      user_id: "test-user",
      name: "Dark Souls",
      status: "want-to-play",
      rating: null,
      note: null,
      created_at: "2026-01-04T00:00:00Z"
    }

  ];

  test("returns all games when filter is all", () => {

    const result = filterGames(games, "all");

    expect(result.length).toBe(4);

  });

  test("filters completed games", () => {

    const result = filterGames(games, "completed");

    expect(result.length).toBe(2);
    expect(result[0].name).toBe("Elden Ring");
    expect(result[1].name).toBe("Sekiro");

  });

  test("filters currently playing games", () => {

    const result = filterGames(games, "playing");

    expect(result.length).toBe(1);
    expect(result[0].name).toBe("Bloodborne");

  });

  test("filters want-to-play games", () => {

    const result = filterGames(games, "want-to-play");

    expect(result.length).toBe(1);
    expect(result[0].name).toBe("Dark Souls");

  });

  test("handles an empty game collection", () => {

    expect(
      filterGames([], "all")
    ).toEqual([]);

  });

  test("returns no games when nothing matches", () => {

    expect(
      filterGames([games[0]], "playing")
    ).toEqual([]);

  });

  test("does not modify the original collection", () => {

    const originalGames = structuredClone(games);

    filterGames(games, "completed");

    expect(games).toEqual(originalGames);

  });

});