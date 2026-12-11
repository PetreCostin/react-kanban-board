# React Kanban Board

![CI](https://github.com/PetreCostin/react-kanban-board/actions/workflows/ci.yml/badge.svg)

A Kanban board built with **React 19 + TypeScript + Vite**, with no UI or drag-and-drop libraries. Drag and drop, undo/redo, persistence and accessibility are all implemented by hand.

**Live demo:** https://petrecostin.github.io/react-kanban-board/

## Features

- **Drag and drop** with the native HTML5 API, a drop-position indicator, and reordering within and across columns (filters taken into account)
- **Keyboard accessible:** every card is focusable and moves with `Alt + ←/→/↑/↓` or the arrow buttons. Screen-reader labels throughout
- **Undo/redo** (`Ctrl+Z`, `Ctrl+Shift+Z`) through a generic `withHistory()` reducer wrapper with a 50-step limit. No-op actions don't fill the history
- **WIP limits** per column, with a visual warning when a column is over its limit (a real Kanban practice)
- Add, delete and filter cards by text or priority. Rename columns (double-click), add or delete columns
- **Persistence** in `localStorage`, validated on load
- Performance: `memo` on cards and `useDeferredValue` on search, so typing stays responsive

## Architecture

```
src/
  board/
    types.ts          Board, Column, Card
    reducer.ts        pure boardReducer + withHistory (undo/redo) + filtering
    initialBoard.ts   demo data
  hooks/
    usePersistentHistory.ts   useReducer + history + localStorage
  components/
    ColumnView.tsx    drop zone, drop-index calculation, WIP limit
    CardView.tsx      draggable, keyboard moves
    AddCardForm.tsx
  App.tsx             toolbar, shortcuts, filtering
tests/                17 tests: reducer unit tests + Testing Library UI tests
```

All state changes go through one **pure reducer**. That makes every change testable without rendering anything, makes undo/redo a small wrapper (keep old states in a stack), and makes persistence one `useEffect`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Pushing to `main` deploys to GitHub Pages automatically (enable Pages → Source: GitHub Actions once).

## License

MIT
