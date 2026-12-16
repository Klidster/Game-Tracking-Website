import type { Game } from "../../types/game";

import {
  formatStatus,
  createStars
} from "../../utils/gameLogic";

interface GameCardProps {
  game: Game;
  onEdit: (game: Game) => void;
  onRemove: (game: Game) => void;
  disabled: boolean;
}

export default function GameCard({
  game,
  onEdit,
  onRemove,
  disabled
}: GameCardProps) {

  return (
    <article className="dashboard-game-card">

      <div className="dashboard-game-image">
        <span aria-hidden="true">🎮</span>
      </div>

      <div className="dashboard-game-content">

        <span
          className={`dashboard-game-status ${game.status}`}
        >
          {formatStatus(game.status)}
        </span>

        <h3>{game.name}</h3>

        {game.status === "completed" && game.rating && (

          <p
            className="dashboard-rating"
            aria-label={`${game.rating} out of 5 stars`}
          >
            {createStars(game.rating)}
          </p>

        )}

        {game.note && (

          <p className="dashboard-game-note">
            {game.note}
          </p>

        )}

        <div className="dashboard-game-actions">

          <button
            type="button"
            className="dashboard-secondary-button"
            onClick={() => onEdit(game)}
            disabled={disabled}
          >
            Edit
          </button>

          <button
            type="button"
            className="dashboard-danger-button"
            onClick={() => onRemove(game)}
            disabled={disabled}
          >
            Remove
          </button>

        </div>

      </div>

    </article>
  );
}