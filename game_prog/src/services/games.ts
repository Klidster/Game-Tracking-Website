import { supabase } from "./supabase";

import type {
  Game,
  GameInput
} from "../types/game";

// GET ALL USER GAMES

export async function getGames(
  userId: string
): Promise<Game[]> {

  const { data, error } = await supabase
    .from("games")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", {
      ascending: false
    });

  if (error) {
    throw error;
  }

  return data as Game[];

}

// ADD GAME

export async function addGame(
  userId: string,
  game: GameInput
): Promise<Game> {

  const { data, error } = await supabase
    .from("games")
    .insert({
      user_id: userId,
      ...game
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Game;

}

// UPDATE GAME

export async function updateGame(
  userId: string,
  gameId: number,
  game: GameInput
): Promise<Game> {

  const { data, error } = await supabase
    .from("games")
    .update(game)
    .eq("id", gameId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Game;

}

// DELETE GAME

export async function deleteGame(
  userId: string,
  gameId: number
): Promise<void> {

  const { error } = await supabase
    .from("games")
    .delete()
    .eq("id", gameId)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) {
    throw error;
  }

}