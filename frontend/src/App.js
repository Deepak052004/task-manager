import { useEffect, useState, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { getTasks, createTask, updateTask, deleteTask, reorderTasks } from './api';
import AddTaskForm from './components/AddTaskForm';
import TaskItem from './components/TaskItem';
import './index.css';

const FILTERS = ['all', 'incomplete', 'completed'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyIds, setBusyIds] = useState(new Set());

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTasks(filter === 'all' ? '' : filter);
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const setBusy = (id, busy) =>
    setBusyIds((prev) => {
      const next = new Set(prev);
      busy ? next.add(id) : next.delete(id);
      return next;
    });

  const handleAdd = async ({ title, priority, dueDate }) => {
    const data = await createTask({ title, priority, dueDate });
    setTasks((prev) => [data.task, ...prev]);
  };

  const handleToggle = async (id, completed) => {
    setBusy(id, true);
    try {
      const data = await updateTask(id, { completed });
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
    } catch (err) { setError(err.message); }
    finally { setBusy(id, false); }
  };

  const handleDelete = async (id) => {
    setBusy(id, true);
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
      setBusy(id, false);
    }
  };

  const handleEdit = async (id, title) => {
    setBusy(id, true);
    try {
      const data = await updateTask(id, { title });
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
    } catch (err) { setError(err.message); }
    finally { setBusy(id, false); }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.index === destination.index) return;

    // Optimistic update
    const reordered = Array.from(tasks);
    const [moved] = reordered.splice(source.index, 1);
    reordered.splice(destination.index, 0, moved);
    setTasks(reordered);

    try {
      await reorderTasks(source.index, destination.index);
    } catch (err) {
      setError(err.message);
      fetchTasks(); // revert on error
    }
  };

  const total = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const highCount = tasks.filter((t) => t.priority === 'high' && !t.completed).length;
  const progressPct = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  return (
    <>
      {/* Animated background */}
      <div className="app-bg">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <main className="app">
        {/* Header */}
        <header className="header">
          <div className="header__eyebrow">✦ Task Manager</div>
          <h1 className="header__title">My Tasks</h1>
          <p className="header__sub">
            <strong>{completedCount}</strong> of <strong>{total}</strong> completed
            {highCount > 0 && <> · <strong style={{ color: 'var(--coral)' }}>{highCount} high priority</strong></>}
          </p>
        </header>

        {/* Progress bar */}
        {total > 0 && (
          <div className="progress-wrap">
            <div className="progress-label">{progressPct}% complete</div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        {/* Stats */}
        {!loading && total > 0 && (
          <div className="stats">
            <div className="stat-pill">
              <span className="stat-dot" style={{ background: 'var(--coral)' }} />
              {tasks.filter(t => t.priority === 'high').length} High
            </div>
            <div className="stat-pill">
              <span className="stat-dot" style={{ background: 'var(--amber)' }} />
              {tasks.filter(t => t.priority === 'medium').length} Medium
            </div>
            <div className="stat-pill">
              <span className="stat-dot" style={{ background: 'var(--mint)' }} />
              {tasks.filter(t => t.priority === 'low').length} Low
            </div>
          </div>
        )}

        {/* Add form */}
        <AddTaskForm onAdd={handleAdd} disabled={loading} />

        {/* Error */}
        {error && (
          <div className="error-banner" role="alert">⚠ {error}</div>
        )}

        {/* Filters */}
        <div className="filters" role="group" aria-label="Filter tasks">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? '📋 All' : f === 'incomplete' ? '⏳ Incomplete' : '✅ Completed'}
            </button>
          ))}
        </div>

        {/* Task list */}
        {loading ? (
          <div className="loading">
            <span className="spinner" />
            Loading your tasks…
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">{filter === 'completed' ? '🎉' : '🌱'}</div>
            <div className="empty-state__text">
              {filter === 'all' ? 'No tasks yet!' : `No ${filter} tasks`}
            </div>
            <div className="empty-state__sub">
              {filter === 'all' ? 'Add your first task above to get started.' : 'Try a different filter.'}
            </div>
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="tasks">
              {(provided) => (
                <ul
                  className="task-list"
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  style={{ listStyle: 'none' }}
                >
                  {tasks.map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <li
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          style={provided.draggableProps.style}
                        >
                          <div className={snapshot.isDragging ? 'is-dragging' : ''}>
                            <TaskItem
                              task={task}
                              onToggle={handleToggle}
                              onDelete={handleDelete}
                              onEdit={handleEdit}
                              disabled={busyIds.has(task.id)}
                              dragHandleProps={provided.dragHandleProps}
                            />
                          </div>
                        </li>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </ul>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </main>
    </>
  );
}
