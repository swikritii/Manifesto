const express = require('express');
const router = express.Router();
const Mood = require('../models/Mood');
const authGuard = require('../middleware/authGuard');

router.use(authGuard);

// @route   GET /api/moods/month
// @desc    Get user's mood log for the current month
// @access  Private
router.get('/month', async (req, res, next) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);

    const moods = await Mood.find({
      user_id: req.user.id,
      date: {
        $gte: startOfMonth,
        $lte: endOfMonth
      }
    }).sort({ date: 1 });

    res.json(moods);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/moods
// @desc    Log a new mood entry (or update today's)
// @access  Private
router.post('/', async (req, res, next) => {
  const { mood, note, date } = req.body;
  if (!mood) {
    return res.status(400).json({ message: 'Mood value is required' });
  }

  try {
    // Standardize date to start of day (midnight) to allow only one entry per day
    const logDate = date ? new Date(date) : new Date();
    logDate.setHours(0, 0, 0, 0);

    // Upsert the mood entry for this day
    const updatedMood = await Mood.findOneAndUpdate(
      { user_id: req.user.id, date: logDate },
      { mood, note },
      { new: true, upsert: true }
    );

    res.json(updatedMood);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
