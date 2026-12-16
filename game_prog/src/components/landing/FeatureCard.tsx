import type { Feature } from "../../types/landing";

interface FeatureCardProps {
  feature: Feature;
}

export default function FeatureCard({
  feature
}: FeatureCardProps) {
  return (
    <article className="feature-card">

      <div className="feature-icon">
        {feature.icon}
      </div>

      <h3>{feature.title}</h3>

      <p>{feature.description}</p>

    </article>
  );
}