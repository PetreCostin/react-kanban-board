import { useDeferredValue, useEffect, useState } from 'react';
import { initialBoard } from './board/initialBoard';
import { matchesFilter } from './board/reducer';
import type { Card, Priority } from './board/types';
import { ColumnView } from './components/ColumnView';
import { usePersistentHistory } from './hooks/usePersistentHistory';

export function App() {
  const { board, dispatch, canUndo, canRedo } = usePersistentHistory(initialBoard);
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState<Priority | 'all'>('all');
  // Typing in the search box stays responsive even on large boards.
  const deferredQuery = useDeferredValue(query);

  // Ctrl/Cmd+Z = undo, Ctrl/Cmd+Shift+Z or Ctrl+Y = redo (but not while typing in a field)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: 'undo' });
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        dispatch({ type: 'redo' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);

  const totalCards = Object.keys(board.cards).length;

  return (
    <div className="app">
      <header className="toolbar">
        <h1>Kanban</h1>
        <input
          type="search"
          placeholder="Filter cards…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter cards"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority | 'all')} aria-label="Filter by priority">
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <div className="spacer" />
        <button onClick={() => dispatch({ type: 'undo' })} disabled={!canUndo} title="Undo (Ctrl+Z)">
          ↶ Undo
        </button>
        <button onClick={() => dispatch({ type: 'redo' })} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
          ↷ Redo
        </button>
        <button onClick={() => dispatch({ type: 'addColumn', id: crypto.randomUUID(), title: 'New column' })}>+ Column</button>
        <button onClick={() => dispatch({ type: 'reset', state: initialBoard })}>Reset</button>
      </header>

      <p className="hint">
        {totalCards} cards · Drag cards between columns, or focus a card and press Alt + arrow keys.
      </p>

      <main className="board">
        {board.columns.map((column, i) => {
          const cards = column.cardIds
            .map((id) => board.cards[id])
            .filter((c): c is Card => !!c && matchesFilter(c, deferredQuery, priority));
          return (
            <ColumnView
              key={column.id}
              column={column}
              cards={cards}
              neighbors={{ left: board.columns[i - 1]?.id, right: board.columns[i + 1]?.id }}
              dispatch={dispatch}
            />
          );
        })}
      </main>
    </div>
  );
}
