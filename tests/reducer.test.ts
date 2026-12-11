import { describe, expect, it } from 'vitest';
import { initialBoard } from '../src/board/initialBoard';
import { boardReducer, matchesFilter, withHistory } from '../src/board/reducer';
import type { Board } from '../src/board/types';

const ids = (board: Board, columnId: string) => board.columns.find((c) => c.id === columnId)!.cardIds;

describe('boardReducer', () => {
  it('moves a card to another column at a given index', () => {
    const next = boardReducer(initialBoard, { type: 'moveCard', cardId: 'c1', toColumnId: 'doing', toIndex: 0 });
    expect(ids(next, 'todo')).toEqual(['c2', 'c3']);
    expect(ids(next, 'doing')).toEqual(['c1', 'c4']);
  });

  it('reorders within a column and clamps out-of-range indexes', () => {
    const next = boardReducer(initialBoard, { type: 'moveCard', cardId: 'c1', toColumnId: 'todo', toIndex: 99 });
    expect(ids(next, 'todo')).toEqual(['c2', 'c3', 'c1']);
  });

  it('never mutates the previous board', () => {
    const snapshot = JSON.stringify(initialBoard);
    boardReducer(initialBoard, { type: 'moveCard', cardId: 'c1', toColumnId: 'done', toIndex: 0 });
    boardReducer(initialBoard, { type: 'deleteCard', cardId: 'c2' });
    expect(JSON.stringify(initialBoard)).toBe(snapshot);
  });

  it('deleting a column deletes its cards', () => {
    const next = boardReducer(initialBoard, { type: 'deleteColumn', columnId: 'todo' });
    expect(next.columns.map((c) => c.id)).toEqual(['doing', 'review', 'done']);
    expect(next.cards.c1).toBeUndefined();
    expect(next.cards.c4).toBeDefined();
  });

  it('returns the same object for impossible actions', () => {
    expect(boardReducer(initialBoard, { type: 'moveCard', cardId: 'nope', toColumnId: 'done', toIndex: 0 })).toBe(initialBoard);
    expect(boardReducer(initialBoard, { type: 'updateCard', cardId: 'nope', changes: { title: 'x' } })).toBe(initialBoard);
  });

  it('sanitizes WIP limits', () => {
    const next = boardReducer(initialBoard, { type: 'setWipLimit', columnId: 'todo', wipLimit: -3.7 });
    expect(next.columns[0]!.wipLimit).toBe(0);
  });
});

describe('withHistory', () => {
  const reducer = withHistory(boardReducer);
  const start = { past: [], present: initialBoard, future: [] };

  it('undoes and redoes changes', () => {
    let h = reducer(start, { type: 'deleteCard', cardId: 'c1' });
    h = reducer(h, { type: 'deleteCard', cardId: 'c2' });
    expect(Object.keys(h.present.cards)).toHaveLength(4);

    h = reducer(h, { type: 'undo' });
    h = reducer(h, { type: 'undo' });
    expect(h.present).toBe(initialBoard);

    h = reducer(h, { type: 'redo' });
    expect(h.present.cards.c1).toBeUndefined();
    expect(h.present.cards.c2).toBeDefined();
  });

  it('clears the redo stack after a new change', () => {
    let h = reducer(start, { type: 'deleteCard', cardId: 'c1' });
    h = reducer(h, { type: 'undo' });
    h = reducer(h, { type: 'deleteCard', cardId: 'c3' });
    expect(h.future).toEqual([]);
  });

  it('ignores no-op actions and undo with empty history', () => {
    expect(reducer(start, { type: 'undo' })).toBe(start);
    expect(reducer(start, { type: 'deleteColumn', columnId: 'missing' })).toBe(start);
  });
});

describe('matchesFilter', () => {
  const card = initialBoard.cards.c4!;
  it('matches title, description and priority', () => {
    expect(matchesFilter(card, 'LOGIN', 'all')).toBe(true);
    expect(matchesFilter(card, 'jwt', 'high')).toBe(true);
    expect(matchesFilter(card, 'jwt', 'low')).toBe(false);
    expect(matchesFilter(card, 'xyz', 'all')).toBe(false);
  });
});
