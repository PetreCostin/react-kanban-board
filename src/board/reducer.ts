import type { Board, Card, Priority } from './types';

export type BoardAction =
  | { type: 'addCard'; columnId: string; card: Card }
  | { type: 'updateCard'; cardId: string; changes: Partial<Pick<Card, 'title' | 'description' | 'priority'>> }
  | { type: 'deleteCard'; cardId: string }
  | { type: 'moveCard'; cardId: string; toColumnId: string; toIndex: number }
  | { type: 'addColumn'; id: string; title: string }
  | { type: 'renameColumn'; columnId: string; title: string }
  | { type: 'setWipLimit'; columnId: string; wipLimit: number }
  | { type: 'deleteColumn'; columnId: string };

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Pure and immutable: every action returns a new board, which makes undo/redo trivial. */
export function boardReducer(board: Board, action: BoardAction): Board {
  switch (action.type) {
    case 'addCard':
      return {
        cards: { ...board.cards, [action.card.id]: action.card },
        columns: board.columns.map((c) =>
          c.id === action.columnId ? { ...c, cardIds: [...c.cardIds, action.card.id] } : c,
        ),
      };

    case 'updateCard': {
      const card = board.cards[action.cardId];
      if (!card) return board;
      return { ...board, cards: { ...board.cards, [card.id]: { ...card, ...action.changes } } };
    }

    case 'deleteCard': {
      const { [action.cardId]: _removed, ...cards } = board.cards;
      return {
        cards,
        columns: board.columns.map((c) => ({ ...c, cardIds: c.cardIds.filter((id) => id !== action.cardId) })),
      };
    }

    case 'moveCard': {
      const target = board.columns.find((c) => c.id === action.toColumnId);
      if (!target || !board.cards[action.cardId]) return board;

      // Remove from wherever it is, then insert at the target position.
      const columns = board.columns.map((c) => ({ ...c, cardIds: c.cardIds.filter((id) => id !== action.cardId) }));
      return {
        ...board,
        columns: columns.map((c) => {
          if (c.id !== action.toColumnId) return c;
          const ids = [...c.cardIds];
          ids.splice(clamp(action.toIndex, 0, ids.length), 0, action.cardId);
          return { ...c, cardIds: ids };
        }),
      };
    }

    case 'addColumn':
      return { ...board, columns: [...board.columns, { id: action.id, title: action.title, wipLimit: 0, cardIds: [] }] };

    case 'renameColumn':
      return {
        ...board,
        columns: board.columns.map((c) => (c.id === action.columnId ? { ...c, title: action.title } : c)),
      };

    case 'setWipLimit':
      return {
        ...board,
        columns: board.columns.map((c) =>
          c.id === action.columnId ? { ...c, wipLimit: Math.max(0, Math.floor(action.wipLimit)) } : c,
        ),
      };

    case 'deleteColumn': {
      const column = board.columns.find((c) => c.id === action.columnId);
      if (!column) return board;
      const cards = { ...board.cards };
      column.cardIds.forEach((id) => delete cards[id]);
      return { cards, columns: board.columns.filter((c) => c.id !== action.columnId) };
    }
  }
}

// ---------------------------------------------------------------------------
// Undo / redo: wraps any reducer with past and future stacks.
// ---------------------------------------------------------------------------

export interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

export type HistoryAction<A> = A | { type: 'undo' } | { type: 'redo' } | { type: 'reset'; state: unknown };

const HISTORY_LIMIT = 50;

export function withHistory<T, A extends { type: string }>(reducer: (state: T, action: A) => T) {
  return (history: History<T>, action: HistoryAction<A>): History<T> => {
    switch (action.type) {
      case 'undo': {
        const previous = history.past.at(-1);
        if (previous === undefined) return history;
        return { past: history.past.slice(0, -1), present: previous, future: [history.present, ...history.future] };
      }
      case 'redo': {
        const [next, ...future] = history.future;
        if (next === undefined) return history;
        return { past: [...history.past, history.present], present: next, future };
      }
      case 'reset':
        return { past: [], present: (action as { state: T }).state, future: [] };
      default: {
        const present = reducer(history.present, action as A);
        if (present === history.present) return history; // no-op: don't pollute history
        return { past: [...history.past, history.present].slice(-HISTORY_LIMIT), present, future: [] };
      }
    }
  };
}

export function matchesFilter(card: Card, query: string, priority: Priority | 'all'): boolean {
  const q = query.trim().toLowerCase();
  const textOk = !q || card.title.toLowerCase().includes(q) || card.description.toLowerCase().includes(q);
  return textOk && (priority === 'all' || card.priority === priority);
}
