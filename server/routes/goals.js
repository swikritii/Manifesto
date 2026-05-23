const express = require('express');
const router = express.Router();
const Goal = require('../models/Goal');
const authGuard = require('../middleware/authGuard');
const { calculateWrapUpStats } = require('../jobs/wrapup');

// Apply authGuard to all routes in this file
router.use(authGuard);

// @route   GET /api/goals/wrapup
// @desc    Get user's monthly wrap up statistics
// @access  Private
router.get('/wrapup', async (req, res, next) => {
  try {
    const stats = await calculateWrapUpStats(req.user.id);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/goals
// @desc    Get user goals
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const goals = await Goal.find({ user_id: req.user.id }).sort({ created_at: -1 });
    res.json(goals);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/goals
// @desc    Create a new goal
// @access  Private
router.post('/', async (req, res, next) => {
  const { title, category, deadline, theme } = req.body;
  if (!title || !category) {
    return res.status(400).json({ message: 'Title and category are required' });
  }

  try {
    const newGoal = new Goal({
      user_id: req.user.id,
      title,
      category,
      deadline: deadline ? new Date(deadline) : null,
      theme: theme || 'pink',
      tasks: []
    });

    const goal = await newGoal.save();
    res.status(201).json(goal);
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/goals/:id
// @desc    Update goal or toggle completion
// @access  Private
router.put('/:id', async (req, res, next) => {
  const { title, category, deadline, theme, is_completed } = req.body;

  try {
    let goal = await Goal.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    if (title !== undefined) goal.title = title;
    if (category !== undefined) goal.category = category;
    if (deadline !== undefined) goal.deadline = deadline ? new Date(deadline) : null;
    if (theme !== undefined) goal.theme = theme;
    if (is_completed !== undefined) goal.is_completed = is_completed;

    await goal.save();
    res.json(goal);
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/goals/:id
// @desc    Delete a goal
// @access  Private
router.delete('/:id', async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found or unauthorized' });
    }
    res.json({ message: 'Goal deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/goals/:id/tasks
// @desc    Add a task to a goal
// @access  Private
router.post('/:id/tasks', async (req, res, next) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Task title is required' });
  }

  try {
    const goal = await Goal.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    goal.tasks.push({ title, isDone: false });
    await goal.save();
    
    res.status(201).json(goal.tasks[goal.tasks.length - 1]);
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/goals/:goalId/tasks/:taskId
// @desc    Toggle/Update a task
// @access  Private
router.put('/:goalId/tasks/:taskId', async (req, res, next) => {
  const { isDone, title } = req.body;

  try {
    const goal = await Goal.findOne({ _id: req.params.goalId, user_id: req.user.id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const task = goal.tasks.id(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (title !== undefined) task.title = title;
    if (isDone !== undefined) {
      task.isDone = isDone;
      task.completed_at = isDone ? new Date() : null;
    }

    await goal.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/goals/:goalId/tasks/:taskId
// @desc    Delete a task
// @access  Private
router.delete('/:goalId/tasks/:taskId', async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.goalId, user_id: req.user.id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const task = goal.tasks.id(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    goal.tasks.pull(req.params.taskId);
    await goal.save();
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
