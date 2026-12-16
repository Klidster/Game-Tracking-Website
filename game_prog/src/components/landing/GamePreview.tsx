import PreviewGameCard from "./PreviewGameCard";
import type { PreviewGame } from "../../types/landing";

const exampleGames: PreviewGame[] = [
  {
    id: 1,
    name: "Elden Ring",
    status: "Completed",
    statusClass: "completed",
    rating: "★★★★★",
    icon: "⚔️",
    theme: "elden-ring"
  },
  {
    id: 2,
    name: "Cyberpunk 2077",
    status: "Playing",
    statusClass: "playing",
    icon: "🌃",
    theme: "cyberpunk"
  },
  {
    id: 3,
    name: "Sekiro",
    status: "Want to Play",
    statusClass: "want-to-play",
    icon: "🗡️",
    theme: "sekiro"
  }
];

export default function GamePreview() {
  return (
    <section className="preview-section">

      <div className="dashboard-preview">

        <div className="preview-header">

          <div>
            <p className="preview-label">
              DASHBOARD PREVIEW
            </p>

            <h2>My Games</h2>
          </div>

          <span className="preview-count">
            {exampleGames.length} Games
          </span>

        </div>

        <div className="game-grid">

          {exampleGames.map((game) => (
            <PreviewGameCard
              key={game.id}
              game={game}
            />
          ))}

        </div>

      </div>

    </section>
  );
}