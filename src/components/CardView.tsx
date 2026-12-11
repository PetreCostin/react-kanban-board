import { memo, type DragEvent, type KeyboardEvent } from 'react';
import type { Card } from '../board/types';

interface Props {
  card: Card;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onMove: (direction: 'left' | 'right' | 'up' | 'down') => void;
  onDelete: () => void;
  onDragStart: (e: DragEvent, cardId: string) => void;
}

/**
 * A card can be moved by mouse (drag and drop) or keyboard:
 * the arrow buttons, or Alt+Arrow keys while the card is focused.
 * memo(): editing one card doesn't re-render every other card on the board.
 */
export const CardView = memo(function CardView({ card, canMoveLeft, canMoveRight, onMove, onDelete, onDragStart }: Props) {
  const onKeyDown = (e: KeyboardEvent) => {
    if (!e.altKey) return;
    const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    };
    const direction = map[e.key];
    if (direction) {
      e.preventDefault();
      onMove(direction);
    }
  };

  return (
    <article
      className="card"
      draggable
      tabIndex={0}
      onDragStart={(e) => onDragStart(e, card.id)}
      onKeyDown={onKeyDown}
      aria-label={`${card.title}, ${card.priority} priority`}
      data-card-id={card.id}
    >
      <header>
        <span className={`priority priority-${card.priority}`}>{card.priority}</span>
        <button className="icon" onClick={onDelete} aria-label={`Delete ${card.title}`}>
          ×
        </button>
      </header>
      <h3>{card.title}</h3>
      {card.description && <p>{card.description}</p>}
      <footer>
        <button className="icon" disabled={!canMoveLeft} onClick={() => onMove('left')} aria-label={`Move ${card.title} left`}>
          ←
        </button>
        <button className="icon" disabled={!canMoveRight} onClick={() => onMove('right')} aria-label={`Move ${card.title} right`}>
          →
        </button>
      </footer>
    </article>
  );
});
