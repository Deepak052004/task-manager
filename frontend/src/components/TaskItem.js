import { useState } from 'react';

const PRIORITY_EMOJI = { high: '🔴', medium: '🟡', low: '🟢' };

function getDueStatus(dueDate) {
  if (!dueDate) return null;
  const today = new Date().toISOString().split('T')[0];
  if (dueDate < today) return 'overdue';
  if (dueDate === today) return 'today';
  return 'upcoming';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short',
  });
}

export default function TaskItem({ task, onToggle, onDelete, onEdit, disabled, dragHandleProps }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const dueStatus = getDueStatus(task.dueDate);

  const handleSave = () => {
    const trimmed = draft.trim();
    if (!trimmed || trimmed === task.title) {
      setDraft(task.title);
      setEditing(false);
      return;
    }
    onEdit(task.id, trimmed);
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') { setDraft(task.title); setEditing(false); }
  };

  return (
    <div className={`task-card priority-${task.priority} ${task.completed ? 'completed' : ''}`}>
      {/* Drag handle */}
      <span className="drag-handle" {...dragHandleProps} title="Drag to reorder">⠿</span>

      {/* Checkbox */}
      <input
        type="checkbox"
        className="task-card__check"
        checked={task.completed}
        onChange={() => onToggle(task.id, !task.completed)}
        disabled={disabled}
        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
      />

      {/* Body */}
      <div className="task-card__body">
        {editing ? (
          <input
            autoFocus
            className="task-card__edit-input"
            value={draft}
            maxLength={200}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
          />
        ) : (
          <div className="task-card__title">{task.title}</div>
        )}

        <div className="task-card__meta">
          <span className={`priority-badge ${task.priority}`}>
            {PRIORITY_EMOJI[task.priority]} {task.priority}
          </span>

          {task.dueDate && (
            <span className={`due-badge ${dueStatus !== 'upcoming' ? dueStatus : ''}`}>
              📅{' '}
              {dueStatus === 'overdue' ? 'Overdue · ' : dueStatus === 'today' ? 'Due today' : ''}
              {dueStatus !== 'today' ? formatDate(task.dueDate) : ''}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className={`task-card__actions ${editing ? 'editing' : ''}`}>
        {editing ? (
          <button className="action-btn save" onClick={handleSave} disabled={disabled}>save</button>
        ) : (
          <button
            className="action-btn"
            onClick={() => { setDraft(task.title); setEditing(true); }}
            disabled={disabled}
          >
            edit
          </button>
        )}
        <button
          className="action-btn danger"
          onClick={() => onDelete(task.id)}
          disabled={disabled}
        >
          del
        </button>
      </div>
    </div>
  );
}
