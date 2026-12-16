import { useEffect, useRef } from "react";

import GameForm from "./GameForm";

import type {
  Game,
  GameInput
} from "../../types/game";

interface GameModalProps {
  game: Game;
  saving: boolean;
  onSave: (game: GameInput) => Promise<boolean>;
  onClose: () => void;
}

export default function GameModal({
  game,
  saving,
  onSave,
  onClose
}: GameModalProps) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {

      if (dialog?.open) {
        dialog.close();
      }

    };

  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="dashboard-modal"
      aria-labelledby="edit-game-heading"
      onCancel={(event) => {

        event.preventDefault();

        if (!saving) {
          onClose();
        }

      }}
      onClick={(event) => {

        if (
          event.target === event.currentTarget &&
          !saving
        ) {

          const rect =
            event.currentTarget.getBoundingClientRect();

          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          ) {
            onClose();
          }

        }

      }}
    >

      <div className="dashboard-modal-content">

        <div className="dashboard-modal-header">

          <h2 id="edit-game-heading">
            Edit Game
          </h2>

          <button
            type="button"
            className="dashboard-modal-close"
            aria-label="Close edit game"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>

        </div>

        <GameForm
          key={game.id}
          initialGame={game}
          onSubmit={onSave}
          saving={saving}
          onCancel={onClose}
        />

      </div>

    </dialog>
  );
}