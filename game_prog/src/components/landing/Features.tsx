import FeatureCard from "./FeatureCard";
import type { Feature } from "../../types/landing";

const features: Feature[] = [
  {
    icon: "🎮",
    title: "Organise Your Games",
    description:
      "Keep all the games you want to play, are currently playing and have completed in one place."
  },
  {
    icon: "📊",
    title: "Track Your Progress",
    description:
      "Update your game status as you play and easily filter your personal gaming library."
  },
  {
    icon: "⭐",
    title: "Rate Your Favourites",
    description:
      "Give completed games a rating and leave personal notes about your experience."
  },
  {
    icon: "🔍",
    title: "Find Games Easily",
    description:
      "Filter your collection by status without having to search through your entire backlog."
  },
  {
    icon: "☁️",
    title: "Cloud Storage",
    description:
      "Your game library is saved online so you can access it whenever you sign in."
  },
  {
    icon: "🔒",
    title: "Your Personal Library",
    description:
      "Create your own account and keep your game collection separate from other users."
  }
];

export default function Features() {
  return (
    <section className="features" id="features">

      <div className="section-heading">

        <p className="eyebrow">
          Features
        </p>

        <h2>
          Your entire backlog. One place.
        </h2>

        <p>
          Everything you need to keep your gaming library
          organised, without unnecessary complexity.
        </p>

      </div>

      <div className="feature-grid">

        {features.map((feature) => (
          <FeatureCard
            key={feature.title}
            feature={feature}
          />
        ))}

      </div>

    </section>
  );
}