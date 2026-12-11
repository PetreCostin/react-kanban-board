export type Priority = 'low' | 'medium' | 'high';

export interface Card {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  createdAt: string;
}

export interface Column {
  id: string;
  title: string;
  /** Work-in-progress limit. 0 means unlimited. */
  wipLimit: number;
  cardIds: string[];
}

export interface Board {
  columns: Column[];
  cards: Record<string, Card>;
}
