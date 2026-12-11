import { useRef, useState, type DragEvent } from 'react';
import type { BoardAction } from '../board/reducer';
import type { Card, Column, Priority } from '../board/types';
import { AddCardForm } from './AddCardForm';
import { CardView } from './CardView';

interface Props {
  column: Column;
  cards: Card[]; // already filtered
  neighbors: { left?: string; right?: string };
  dispatch: (action: BoardAction) => void;
}

export function ColumnView({ column, cards, neighbors, dispatch }: Props) {
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const count = column.cardIds.length;
  const overLimit = column.wipLimit > 0 && count > column.wipLimit;

  /** Works out where the dragged card would land from the mouse position. */
  const indexFromPointer = (clientY: number): number => {
    const elements = [...(listRef.current?.querySelectorAll<HTMLElement>('[data-card-id]') ?? [])];
    const i = elements.findIndex((el) => {
      const box = el.getBoundingClientRect();
      return clientY < box.top + box.height / 2;
    });
    return i === -1 ? elements.length : i;
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain');
    const visibleIndex = indexFromPointer(e.clientY);
    setDropIndex(null);
    if (!cardId) return;

    // Convert the position among visible (filtered) cards to an index in the full list.
    const anchor = cards[visibleIndex]?.id;
    let toIndex = anchor ? column.cardIds.indexOf(anchor) : column.cardIds.length;
    const from = column.cardIds.indexOf(cardId);
    if (from !== -1 && from < toIndex) toIndex -= 1; // the card leaves its old slot first
    dispatch({ type: 'moveCard', cardId, toColumnId: column.id, toIndex });
  };

  const moveCard = (cardId: string, direction: 'left' | 'right' | 'up' | 'down') => {
    const position = column.cardIds.indexOf(cardId);
    if (direction === 'up' || direction === 'down') {
      const toIndex = position + (direction === 'up' ? -1 : 1);
      if (toIndex >= 0 && toIndex < count) dispatch({ type: 'moveCard', cardId, toColumnId: column.id, toIndex });
      return;
    }
    const target = direction === 'left' ? neighbors.left : neighbors.right;
    if (target) dispatch({ type: 'moveCard', cardId, toColumnId: target, toIndex: Number.MAX_SAFE_INTEGER });
  };

  const addCard = (title: string, description: string, priority: Priority) =>
    dispatch({
      type: 'addCard',
      columnId: column.id,
      card: { id: crypto.randomUUID(), title, description, priority, createdAt: new Date().toISOString() },
    });

  return (
    <section
      className={`column${overLimit ? ' over-limit' : ''}${dropIndex !== null ? ' drag-over' : ''}`}
      aria-label={`${column.title} column`}
      onDragOver={(e) => {
        e.preventDefault();
        setDropIndex(indexFromPointer(e.clientY));
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropIndex(null);
      }}
      onDrop={onDrop}
    >
      <header className="column-header">
        {editing ? (
          <input
            autoFocus
            defaultValue={column.title}
            aria-label="Column title"
            onBlur={(e) => {
              const title = e.target.value.trim();
              if (title) dispatch({ type: 'renameColumn', columnId: column.id, title });
              setEditing(false);
            }}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
        ) : (
          <h2 onDoubleClick={() => setEditing(true)} title="Double-click to rename">
            {column.title}
          </h2>
        )}
        <span className="count" title={column.wipLimit ? `WIP limit ${column.wipLimit}` : 'No WIP limit'}>
          {count}
          {column.wipLimit > 0 && ` / ${column.wipLimit}`}
        </span>
      </header>
      {overLimit && (
        <p className="warning" role="status">
          Over WIP limit: finish something first
        </p>
      )}

      <div className="cards" ref={listRef}>
        {cards.map((card, i) => (
          <div key={card.id}>
            {dropIndex === i && <div className="drop-indicator" />}
            <CardView
              card={card}
              canMoveLeft={!!neighbors.left}
              canMoveRight={!!neighbors.right}
              onMove={(dir) => moveCard(card.id, dir)}
              onDelete={() => dispatch({ type: 'deleteCard', cardId: card.id })}
              onDragStart={(e, id) => {
                e.dataTransfer.setData('text/plain', id);
                e.dataTransfer.effectAllowed = 'move';
              }}
            />
          </div>
        ))}
        {dropIndex === cards.length && <div className="drop-indicator" />}
      </div>

      <AddCardForm columnTitle={column.title} onAdd={addCard} />

      <footer className="column-footer">
        <label>
          WIP limit
          <input
            type="number"
            min={0}
            value={column.wipLimit}
            onChange={(e) => dispatch({ type: 'setWipLimit', columnId: column.id, wipLimit: Number(e.target.value) })}
          />
        </label>
        <button
          className="link danger"
          onClick={() => {
            if (count === 0 || confirm(`Delete "${column.title}" and its ${count} cards?`)) {
              dispatch({ type: 'deleteColumn', columnId: column.id });
            }
          }}
        >
          Delete column
        </button>
      </footer>
    </section>
  );
}
