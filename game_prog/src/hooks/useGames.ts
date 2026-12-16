import {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import { useAuth } from "./useAuth";

import {
  getGames,
  addGame,
  updateGame,
  deleteGame
} from "../services/games";

import type {
  Game,
  GameInput
} from "../types/game";

export function useGames() {

  const { user } = useAuth();

  const userId = user?.id;

  const [games, setGames] =
    useState<Game[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const requestId = useRef(0);

  const savingRef = useRef(false);

  // LOAD GAMES

  const loadGames = useCallback(async () => {

    const currentRequest = ++requestId.current;

    setError("");
    setLoading(true);

    if (!userId) {

      setGames([]);
      setLoading(false);

      return;

    }

    try {

      const data = await getGames(userId);

      if (currentRequest === requestId.current) {
        setGames(data);
      }

    } catch (error) {

      if (currentRequest === requestId.current) {

        console.error(error);

        setError(
          "Could not load your games."
        );

      }

    } finally {

      if (currentRequest === requestId.current) {
        setLoading(false);
      }

    }

  }, [userId]);

  // LOAD ON MOUNT OR USER CHANGE

  useEffect(() => {

    setGames([]);

    void loadGames();

    return () => {
      requestId.current++;
    };

  }, [loadGames]);

  // CREATE GAME

  async function createGame(
    game: GameInput
  ): Promise<boolean> {

    if (!userId || savingRef.current) {
      return false;
    }

    savingRef.current = true;
    setSaving(true);
    setError("");

    try {

      const newGame = await addGame(
        userId,
        game
      );

      setGames((previousGames) => [
        newGame,
        ...previousGames
      ]);

      return true;

    } catch (error) {

      console.error(error);

      setError(
        "Could not add game."
      );

      return false;

    } finally {

      savingRef.current = false;
      setSaving(false);

    }

  }

  // EDIT GAME

  async function editGame(
    gameId: number,
    game: GameInput
  ): Promise<boolean> {

    if (!userId || savingRef.current) {
      return false;
    }

    savingRef.current = true;
    setSaving(true);
    setError("");

    try {

      const updatedGame = await updateGame(
        userId,
        gameId,
        game
      );

      setGames((previousGames) =>
        previousGames.map((existingGame) =>
          existingGame.id === gameId
            ? updatedGame
            : existingGame
        )
      );

      return true;

    } catch (error) {

      console.error(error);

      setError(
        "Could not update game."
      );

      return false;

    } finally {

      savingRef.current = false;
      setSaving(false);

    }

  }

  // REMOVE GAME

  async function removeGame(
    gameId: number
  ): Promise<boolean> {

    if (!userId || savingRef.current) {
      return false;
    }

    savingRef.current = true;
    setSaving(true);
    setError("");

    try {

      await deleteGame(
        userId,
        gameId
      );

      setGames((previousGames) =>
        previousGames.filter(
          (game) => game.id !== gameId
        )
      );

      return true;

    } catch (error) {

      console.error(error);

      setError(
        "Could not remove game."
      );

      return false;

    } finally {

      savingRef.current = false;
      setSaving(false);

    }

  }

  // CLEAR ERROR MESSAGE

  function clearError() {
    setError("");
  }

  return {
    games,
    loading,
    saving,
    error,
    loadGames,
    createGame,
    editGame,
    removeGame,
    clearError
  };

}