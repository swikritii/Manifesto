const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');
const authGuard = require('../middleware/authGuard');

router.use(authGuard);

// @route   GET /api/tasks
// @desc    Get user tasks
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const { period } = req.query; // optional filter
    const query = { user_id: req.user.id };
    if (period) {
      query.period = period;
    }
    const tasks = await Task.find(query).sort({ created_at: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', async (req, res, next) => {
  const { title, period, time_preference, xp_reward } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Task title is required' });
  }

  try {
    const newTask = new Task({
      user_id: req.user.id,
      title,
      period: period || 'daily',
      time_preference: time_preference || 'anytime',
      xp_reward: xp_reward || 10
    });

    const task = await newTask.save();
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/tasks/:id/complete
// @desc    Mark task as completed and award XP
// @access  Private
router.put('/:id/complete', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.status === 'completed') {
      return res.status(400).json({ message: 'Task is already completed' });
    }

    task.status = 'completed';
    task.completed_at = new Date();
    await task.save();

    // Award XP to user
    const user = await User.findById(req.user.id);
    user.xp += task.xp_reward;
    
    // Simple leveling logic: Every 100 XP = 1 Level
    const nextLevelXp = user.level * 100;
    let leveledUp = false;
    
    if (user.xp >= nextLevelXp) {
      user.level += 1;
      leveledUp = true;
    }
    
    await user.save();

    res.json({
      task,
      user_xp: user.xp,
      user_level: user.level,
      leveled_up: leveledUp
    });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
