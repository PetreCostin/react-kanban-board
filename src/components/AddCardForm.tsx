import { useState, type FormEvent } from 'react';
import type { Priority } from '../board/types';

interface Props {
  columnTitle: string;
  onAdd: (title: string, description: string, priority: Priority) => void;
}

export function AddCardForm({ columnTitle, onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), description.trim(), priority);
    setTitle('');
    setDescription('');
    setPriority('medium');
    setOpen(false);
  };

  if (!open) {
    return (
      <button className="add-card" onClick={() => setOpen(true)}>
        + Add card
      </button>
    );
  }

  return (
    <form className="card-form" onSubmit={submit} aria-label={`New card in ${columnTitle}`}>
      <input autoFocus placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Card title" maxLength={120} />
      <textarea placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} aria-label="Card description" rows={2} />
      <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Priority">
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <div className="row">
        <button type="submit" className="primary">
          Add
        </button>
        <button type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
