import type { Board, Card, Priority } from './types';

const now = new Date().toISOString();
const card = (id: string, title: string, priority: Priority, description = ''): Card => ({
  id,
  title,
  description,
  priority,
  createdAt: now,
});

export const initialBoard: Board = {
  columns: [
    { id: 'todo', title: 'To do', wipLimit: 0, cardIds: ['c1', 'c2', 'c3'] },
    { id: 'doing', title: 'In progress', wipLimit: 3, cardIds: ['c4'] },
    { id: 'review', title: 'Review', wipLimit: 2, cardIds: ['c5'] },
    { id: 'done', title: 'Done', wipLimit: 0, cardIds: ['c6'] },
  ],
  cards: {
    c1: card('c1', 'Design database schema', 'high', 'Users, accounts, transactions'),
    c2: card('c2', 'Set up CI pipeline', 'medium', 'Lint, test and build on every push'),
    c3: card('c3', 'Write README', 'low'),
    c4: card('c4', 'Implement login API', 'high', 'JWT + refresh tokens'),
    c5: card('c5', 'Dashboard UI', 'medium', 'Charts for monthly spending'),
    c6: card('c6', 'Project kickoff', 'low'),
  },
};
