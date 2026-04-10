const { v4: uuidv4 } = require('uuid');

let tasks = [
  {
    id: uuidv4(),
    title: 'Review project requirements',
    completed: true,
    priority: 'high',
    dueDate: null,
    order: 0,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: uuidv4(),
    title: 'Set up development environment',
    completed: false,
    priority: 'medium',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: 'Write unit tests',
    completed: false,
    priority: 'low',
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    order: 2,
    createdAt: new Date().toISOString(),
  },
];

const VALID_PRIORITIES = ['low', 'medium', 'high'];

const getAll = () => [...tasks].sort((a, b) => a.order - b.order);

const getById = (id) => tasks.find((t) => t.id === id);

const create = ({ title, priority = 'medium', dueDate = null }) => {
  const maxOrder = tasks.reduce((max, t) => Math.max(max, t.order), -1);
  const task = {
    id: uuidv4(),
    title: title.trim(),
    completed: false,
    priority: VALID_PRIORITIES.includes(priority) ? priority : 'medium',
    dueDate: dueDate || null,
    order: maxOrder + 1,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
};

const update = (id, fields) => {
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const { completed, title, priority, dueDate } = fields;
  if (completed !== undefined) tasks[idx].completed = completed;
  if (title !== undefined) tasks[idx].title = title.trim();
  if (priority !== undefined && VALID_PRIORITIES.includes(priority)) tasks[idx].priority = priority;
  if (dueDate !== undefined) tasks[idx].dueDate = dueDate || null;
  return tasks[idx];
};

const reorder = (sourceIndex, destIndex) => {
  const sorted = getAll();
  const [moved] = sorted.splice(sourceIndex, 1);
  sorted.splice(destIndex, 0, moved);
  sorted.forEach((t, i) => {
    const idx = tasks.findIndex((x) => x.id === t.id);
    if (idx !== -1) tasks[idx].order = i;
  });
  return getAll();
};

const remove = (id) => {
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  tasks.splice(idx, 1);
  return true;
};

module.exports = { getAll, getById, create, update, reorder, remove, VALID_PRIORITIES };
