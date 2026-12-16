export type GameStatus =
  | "want-to-play"
  | "playing"
  | "completed";

export type GameFilter =
  | "all"
  | GameStatus;

export type GameRating =
  | 1
  | 2
  | 3
  | 4
  | 5;

export interface Game {
  id: number;
  user_id: string;
  name: string;
  status: GameStatus;
  note: string | null;
  rating: GameRating | null;
  created_at: string;
}

export interface GameInput {
  name: string;
  status: GameStatus;
  note: string;
  rating: GameRating | null;
}