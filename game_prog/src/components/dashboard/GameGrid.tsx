import GameCard from "./GameCard";
import type { Game } from "../../types/game";

interface GameGridProps {
  games: Game[];
  loading: boolean;
  saving: boolean;
  onEdit: (game: Game) => void;
  onRemove: (game: Game) => void;
}

export default function GameGrid({
  games,
  loading,
  saving,
  onEdit,
  onRemove
}: GameGridProps) {

  if (loading) {
    return (
      <p className="dashboard-empty-message" role="status">
        Loading your games...
      </p>
    );
  }

  if (games.length === 0) {
    return (
      <p className="dashboard-empty-message">
        No games found.
      </p>
    );
  }

  return (
    <div className="dashboard-game-grid">

      {games.map((game) => (

        <GameCard
          key={game.id}
          game={game}
          onEdit={onEdit}
          onRemove={onRemove}
          disabled={saving}
        />

      ))}

    </div>
  );
}