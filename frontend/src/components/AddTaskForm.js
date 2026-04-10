import { useState } from 'react';

export default function AddTaskForm({ onAdd, disabled }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) { setError('Please enter a task title.'); return; }
    if (trimmed.length > 200) { setError('Title must be under 200 characters.'); return; }

    setError('');
    setLoading(true);
    try {
      await onAdd({ title: trimmed, priority, dueDate: dueDate || null });
      setTitle('');
      setDueDate('');
      setPriority('medium');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="add-card">
      <form onSubmit={handleSubmit}>
        <div className="add-card__row">
          <input
            className={`add-card__input ${error ? 'error' : ''}`}
            type="text"
            placeholder="What needs to be done? ✨"
            value={title}
            maxLength={200}
            onChange={(e) => { setTitle(e.target.value); if (error) setError(''); }}
            disabled={disabled || loading}
          />
          <button
            className="add-card__btn"
            type="submit"
            disabled={disabled || loading || !title.trim()}
          >
            {loading ? '…' : '+ Add'}
          </button>
        </div>

        <div className="add-card__meta">
          <select
            className="add-card__select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={disabled || loading}
          >
            <option value="high">🔴 High priority</option>
            <option value="medium">🟡 Medium priority</option>
            <option value="low">🟢 Low priority</option>
          </select>

          <input
            className="add-card__date"
            type="date"
            value={dueDate}
            min={today}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={disabled || loading}
            title="Due date (optional)"
          />
        </div>

        {error && <p className="add-card__error">⚠ {error}</p>}
      </form>
    </div>
  );
}
