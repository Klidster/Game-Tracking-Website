import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { useGames } from "../hooks/useGames";

import { signOut } from "../services/auth";
import { filterGames } from "../utils/gameLogic";

import type {
  Game,
  GameFilter,
  GameInput
} from "../types/game";

import DashboardNavbar from "../components/dashboard/DashboardNavbar";
import DashboardStats from "../components/dashboard/DashboardStats";
import GameCardGrid from "../components/dashboard/GameGrid";
import GameFilters from "../components/dashboard/GameFilters";
import GameForm from "../components/dashboard/GameForm";
import GameModal from "../components/dashboard/GameModal";

import "../styles/dashboard.css";

export default function Dashboard() {

  const { user } = useAuth();

  const navigate = useNavigate();

  const {
    games,
    loading,
    saving,
    error,
    loadGames,
    createGame,
    editGame,
    removeGame,
    clearError
  } = useGames();

  const [filter, setFilter] =
    useState<GameFilter>("all");

  const [search, setSearch] =
    useState("");

  const [editingGame, setEditingGame] =
    useState<Game | null>(null);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState("");

  const [notification, setNotification] =
    useState("");

  const busy = saving || loggingOut;

  // FILTER AND SEARCH GAMES

  const filteredGames = filterGames(
    games,
    filter
  ).filter((game) =>

    game.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())

  );

  // ADD GAME

  async function handleAddGame(
    game: GameInput
  ): Promise<boolean> {

    setNotification("");

    const success = await createGame(game);

    if (success) {

      setFilter("all");
      setSearch("");

      setNotification(
        `${game.name} added to your library.`
      );

      document
        .getElementById("library")
        ?.scrollIntoView({
          behavior: "smooth"
        });

    }

    return success;

  }

  // OPEN EDIT MODAL

  function handleOpenEdit(game: Game) {

    clearError();
    setNotification("");

    setEditingGame(game);

  }

  // SAVE EDITED GAME

  async function handleEditGame(
    game: GameInput
  ): Promise<boolean> {

    if (!editingGame) {
      return false;
    }

    const success = await editGame(
      editingGame.id,
      game
    );

    if (success) {

      setEditingGame(null);

      setNotification(
        `${game.name} updated successfully.`
      );

    }

    return success;

  }

  // REMOVE GAME

  async function handleRemoveGame(game: Game) {

    const confirmed = window.confirm(
      `Remove "${game.name}" from your library?`
    );

    if (!confirmed) {
      return;
    }

    setNotification("");

    const success = await removeGame(game.id);

    if (success) {

      setNotification(
        `${game.name} removed from your library.`
      );

    }

  }

  // LOGOUT

  async function handleLogout() {

    if (busy) {
      return;
    }

    setLoggingOut(true);
    setLogoutError("");

    try {

      const { error } = await signOut();

      if (error) {
        throw error;
      }

      navigate("/login", {
        replace: true
      });

    } catch (error) {

      setLogoutError(
        error instanceof Error
          ? error.message
          : "Could not sign out."
      );

    } finally {

      setLoggingOut(false);

    }

  }

  return (
    <div className="dashboard-page">

      <DashboardNavbar
        email={user?.email ?? ""}
        onLogout={handleLogout}
        loggingOut={busy}
      />

      <main className="dashboard-main">

        <section className="dashboard-welcome">

          <p className="dashboard-eyebrow">
            Your personal gaming library
          </p>

          <h1>My Dashboard</h1>

          <p>
            Track your progress, organise your games
            and build your personal collection.
          </p>

        </section>

        {!loading && (

          <DashboardStats games={games} />

        )}

        {(error || logoutError) && (

          <div className="dashboard-error" role="alert">

            <p>{error || logoutError}</p>

            <button
              type="button"
              className="dashboard-secondary-button"
              disabled={busy || loading}
              onClick={() => {

                setLogoutError("");

                void loadGames();

              }}
            >
              Refresh Library
            </button>

          </div>

        )}

        {notification && (

          <div
            className="dashboard-notification"
            role="status"
          >

            <span>{notification}</span>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setNotification("")}
            >
              ×
            </button>

          </div>

        )}

        <section
          id="library"
          className="dashboard-library"
        >

          <div className="dashboard-section-heading">

            <div>

              <h2>My Games</h2>

              <p>
                Manage and explore your game collection.
              </p>

            </div>

            <a
              href="#add-game"
              className="dashboard-primary-button"
            >
              + Add Game
            </a>

          </div>

          <GameFilters
            filter={filter}
            search={search}
            onFilterChange={setFilter}
            onSearchChange={setSearch}
          />

          {!loading && (

            <p className="dashboard-results-count">
              Showing {filteredGames.length} of{" "}
              {games.length} games
            </p>

          )}

          <GameCardGrid
            games={filteredGames}
            loading={loading}
            saving={busy}
            onEdit={handleOpenEdit}
            onRemove={handleRemoveGame}
          />

        </section>

        <section
          id="add-game"
          className="dashboard-add-section"
        >

          <div className="dashboard-section-heading">

            <div>

              <h2>Add a Game</h2>

              <p>
                Add a new game to your personal library.
              </p>

            </div>

          </div>

          <div className="dashboard-form-card">

            <GameForm
              onSubmit={handleAddGame}
              saving={busy || loading}
            />

          </div>

        </section>

      </main>

      {editingGame && (

        <GameModal
          key={editingGame.id}
          game={editingGame}
          saving={busy}
          onSave={handleEditGame}
          onClose={() => setEditingGame(null)}
        />

      )}

      <footer className="dashboard-footer">

        <p>
          &copy; {new Date().getFullYear()} GameProg.
          Your games. Your progress.
        </p>

      </footer>

    </div>
  );
}