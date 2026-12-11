import { useEffect, useReducer } from 'react';
import { boardReducer, withHistory, type BoardAction, type HistoryAction } from '../board/reducer';
import type { Board } from '../board/types';

const STORAGE_KEY = 'kanban-board-v1';
const reducer = withHistory(boardReducer);

function isBoard(value: unknown): value is Board {
  const v = value as Board;
  return !!v && Array.isArray(v.columns) && typeof v.cards === 'object' && v.cards !== null;
}

function load(fallback: Board): Board {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isBoard(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/** Board state with undo/redo, saved to localStorage after every change. */
export function usePersistentHistory(fallback: Board) {
  const [history, dispatch] = useReducer(reducer, fallback, (initial) => ({
    past: [],
    present: load(initial),
    future: [],
  }));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.present));
  }, [history.present]);

  return {
    board: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    dispatch: dispatch as (action: HistoryAction<BoardAction>) => void,
  };
}
