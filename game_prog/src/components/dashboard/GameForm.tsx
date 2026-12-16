import { useState, useId } from "react";
import type { FormEvent } from "react";

import type {
  Game,
  GameInput,
  GameStatus
} from "../../types/game";

import { getRating } from "../../utils/gameLogic";

interface GameFormProps {
  initialGame?: Game;
  onSubmit: (game: GameInput) => Promise<boolean>;
  saving: boolean;
  onCancel?: () => void;
}

export default function GameForm({
  initialGame,
  onSubmit,
  saving,
  onCancel
}: GameFormProps) {

  const formId = useId();

  const [name, setName] = useState(
    initialGame?.name ?? ""
  );

  const [status, setStatus] = useState<GameStatus>(
    initialGame?.status ?? "want-to-play"
  );

  const [note, setNote] = useState(
    initialGame?.note ?? ""
  );

  const [rating, setRating] = useState(
    initialGame?.rating?.toString() ?? ""
  );

  const [formError, setFormError] = useState("");

  const isEditing = Boolean(initialGame);

  function handleStatusChange(
    newStatus: GameStatus
  ) {

    setStatus(newStatus);

    if (newStatus !== "completed") {
      setRating("");
    }

  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (saving) {
      return;
    }

    setFormError("");

    if (!name.trim()) {

      setFormError("Please enter a game name.");

      return;

    }

    try {

      const success = await onSubmit({
        name: name.trim(),
        status,
        note: note.trim(),
        rating: getRating(status, rating)
      });

      if (!success) {

        setFormError(
          "Could not save your game. Please try again."
        );

        return;

      }

      if (!isEditing) {

        setName("");
        setStatus("want-to-play");
        setNote("");
        setRating("");

      }

    } catch (error) {

      console.error(error);

      setFormError(
        "Something went wrong while saving your game."
      );

    }

  }

  return (
    <form
      className="dashboard-game-form"
      onSubmit={handleSubmit}
    >

      <div className="dashboard-form-group">

        <label htmlFor={`${formId}-name`}>
          Game Name
        </label>

        <input
          id={`${formId}-name`}
          type="text"
          placeholder="Enter game name..."
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          disabled={saving}
          required
        />

      </div>

      <div className="dashboard-form-group">

        <label htmlFor={`${formId}-status`}>
          Status
        </label>

        <select
          id={`${formId}-status`}
          value={status}
          onChange={(event) =>
            handleStatusChange(
              event.target.value as GameStatus
            )
          }
          disabled={saving}
        >

          <option value="want-to-play">
            Want to Play
          </option>

          <option value="playing">
            Playing
          </option>

          <option value="completed">
            Completed
          </option>

        </select>

      </div>

      {status === "completed" && (

        <div className="dashboard-form-group">

          <label htmlFor={`${formId}-rating`}>
            Rating
          </label>

          <select
            id={`${formId}-rating`}
            value={rating}
            onChange={(event) =>
              setRating(event.target.value)
            }
            disabled={saving}
          >

            <option value="">No Rating</option>

            {[1, 2, 3, 4, 5].map((value) => (

              <option key={value} value={value}>
                {value} {value === 1 ? "Star" : "Stars"}
              </option>

            ))}

          </select>

        </div>

      )}

      <div className="dashboard-form-group">

        <label htmlFor={`${formId}-note`}>
          Note
        </label>

        <textarea
          id={`${formId}-note`}
          placeholder="Add a short note..."
          value={note}
          onChange={(event) =>
            setNote(event.target.value)
          }
          disabled={saving}
        />

      </div>

      {formError && (

        <p className="dashboard-error" role="alert">
          {formError}
        </p>

      )}

      <div className="dashboard-form-actions">

        {onCancel && (

          <button
            type="button"
            className="dashboard-secondary-button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

        )}

        <button
          type="submit"
          className="dashboard-primary-button"
          disabled={saving}
        >

          {saving
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Add Game"}

        </button>

      </div>

    </form>
  );
}