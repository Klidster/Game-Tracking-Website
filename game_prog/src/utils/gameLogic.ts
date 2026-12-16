import type {
  Game,
  GameStatus,
  GameRating,
  GameFilter
} from "../types/game";

// FORMAT GAME STATUS

export function formatStatus(
  status: GameStatus
): string {

  switch (status) {

    case "want-to-play":
      return "Want to Play";

    case "playing":
      return "Playing";

    case "completed":
      return "Completed";

    default:
      return status;

  }

}

// CREATE STAR RATING

export function createStars(
  rating: GameRating | null
): string {

  if (!rating) {
    return "";
  }

  return (
    "★".repeat(rating) +
    "☆".repeat(5 - rating)
  );

}

// GET VALID RATING

export function getRating(
  status: GameStatus,
  ratingValue: string
): GameRating | null {

  if (
    status !== "completed" ||
    !ratingValue
  ) {
    return null;
  }

  const rating = Number(ratingValue);

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return null;
  }

  return rating as GameRating;

}

// FILTER GAMES

export function filterGames(
  games: Game[],
  filter: GameFilter
): Game[] {

  if (filter === "all") {
    return games;
  }

  return games.filter(
    (game) => game.status === filter
  );

}