import type { GameFilter } from "../../types/game";

interface GameFiltersProps {
  filter: GameFilter;
  search: string;
  onFilterChange: (filter: GameFilter) => void;
  onSearchChange: (search: string) => void;
}

const filters: {
  value: GameFilter;
  label: string;
}[] = [
  {
    value: "all",
    label: "All"
  },
  {
    value: "want-to-play",
    label: "Want to Play"
  },
  {
    value: "playing",
    label: "Playing"
  },
  {
    value: "completed",
    label: "Completed"
  }
];

export default function GameFilters({
  filter,
  search,
  onFilterChange,
  onSearchChange
}: GameFiltersProps) {

  return (
    <div className="dashboard-filters">

      <div className="dashboard-search">

        <input
          type="search"
          aria-label="Search your games"
          placeholder="Search your games..."
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
        />

      </div>

      <div className="dashboard-filter-buttons">

        {filters.map((item) => (

          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            className={`dashboard-filter-button ${
              filter === item.value ? "active" : ""
            }`}
            onClick={() =>
              onFilterChange(item.value)
            }
          >
            {item.label}
          </button>

        ))}

      </div>

    </div>
  );
}