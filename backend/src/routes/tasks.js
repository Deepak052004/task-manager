const express = require('express');
const router = express.Router();
const store = require('../store/tasks');

// GET /tasks
router.get('/', (req, res) => {
  let tasks = store.getAll();
  const { status } = req.query;
  if (status === 'completed') tasks = tasks.filter((t) => t.completed);
  else if (status === 'incomplete') tasks = tasks.filter((t) => !t.completed);
  res.json({ tasks });
});

// POST /tasks
router.post('/', (req, res) => {
  const { title, priority, dueDate } = req.body;
  if (!title || typeof title !== 'string' || !title.trim())
    return res.status(400).json({ error: 'Title is required and must be a non-empty string.' });
  if (title.trim().length > 200)
    return res.status(400).json({ error: 'Title must not exceed 200 characters.' });
  const task = store.create({ title, priority, dueDate });
  res.status(201).json({ task });
});

// PATCH /tasks/reorder
router.patch('/reorder', (req, res) => {
  const { sourceIndex, destIndex } = req.body;
  if (typeof sourceIndex !== 'number' || typeof destIndex !== 'number')
    return res.status(400).json({ error: 'sourceIndex and destIndex must be numbers.' });
  const tasks = store.reorder(sourceIndex, destIndex);
  res.json({ tasks });
});

// PATCH /tasks/:id
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const { completed, title, priority, dueDate } = req.body;
  if (completed === undefined && title === undefined && priority === undefined && dueDate === undefined)
    return res.status(400).json({ error: 'Provide at least one field to update.' });
  if (completed !== undefined && typeof completed !== 'boolean')
    return res.status(400).json({ error: '"completed" must be a boolean.' });
  if (title !== undefined && (!title.trim() || title.trim().length > 200))
    return res.status(400).json({ error: 'Title must be a non-empty string under 200 chars.' });
  if (priority !== undefined && !store.VALID_PRIORITIES.includes(priority))
    return res.status(400).json({ error: `Priority must be one of: ${store.VALID_PRIORITIES.join(', ')}` });
  const task = store.update(id, { completed, title, priority, dueDate });
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  res.json({ task });
});

// DELETE /tasks/:id
router.delete('/:id', (req, res) => {
  const deleted = store.remove(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Task not found.' });
  res.json({ message: 'Task deleted successfully.' });
});

module.exports = router;
