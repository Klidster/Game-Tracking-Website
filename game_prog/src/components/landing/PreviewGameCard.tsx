import type { PreviewGame } from "../../types/landing";

interface PreviewGameCardProps {
  game: PreviewGame;
}

export default function PreviewGameCard({
  game
}: PreviewGameCardProps) {
  return (
    <article className="preview-card">

      <div className={`game-image ${game.theme}`}>
        <span>{game.icon}</span>
      </div>

      <div className="game-content">

        <span className={`game-status ${game.statusClass}`}>
          {game.status}
        </span>

        <h3>{game.name}</h3>

        {game.rating && (
          <p className="rating">
            {game.rating}
          </p>
        )}

      </div>

    </article>
  );
}