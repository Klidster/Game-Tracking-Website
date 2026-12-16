import type { Game } from "../../types/game";

interface DashboardStatsProps {
  games: Game[];
}

export default function DashboardStats({
  games
}: DashboardStatsProps) {

  const stats = [
    {
      label: "Total Games",
      value: games.length,
      icon: "🎮"
    },
    {
      label: "Want to Play",
      value: games.filter(
        (game) => game.status === "want-to-play"
      ).length,
      icon: "📋"
    },
    {
      label: "Currently Playing",
      value: games.filter(
        (game) => game.status === "playing"
      ).length,
      icon: "🕹️"
    },
    {
      label: "Completed",
      value: games.filter(
        (game) => game.status === "completed"
      ).length,
      icon: "🏆"
    }
  ];

  return (
    <div className="dashboard-stats">

      {stats.map((stat) => (

        <article
          className="dashboard-stat-card"
          key={stat.label}
        >

          <span className="dashboard-stat-icon">
            {stat.icon}
          </span>

          <div>

            <p>{stat.label}</p>

            <h2>{stat.value}</h2>

          </div>

        </article>

      ))}

    </div>
  );
}