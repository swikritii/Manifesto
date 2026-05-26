const Goal = require('../models/Goal');
const Mood = require('../models/Mood');
const User = require('../models/User');

const calculateWrapUpStats = async (userId) => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);

  // 1. Goals Crushed (Goals completed this month)
  const completedGoalsCount = await Goal.countDocuments({
    user_id: userId,
    is_completed: true,
    updatedAt: { $gte: startOfMonth, $lte: endOfMonth }
  });

  // 2. Best Streak
  const user = await User.findById(userId);
  const streak = user ? user.streak_count : 0;

  // 3. Most Productive Day (Day of the week with most tasks checked done this month)
  const goals = await Goal.find({
    user_id: userId,
    'tasks.is_done': true
  });

  const dayCounts = {
    Sunday: 0, Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0
  };

  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  goals.forEach(goal => {
    goal.tasks.forEach(task => {
      if (task.is_done && task.completed_at && task.completed_at >= startOfMonth && task.completed_at <= endOfMonth) {
        const dayName = daysOfWeek[new Date(task.completed_at).getDay()];
        dayCounts[dayName]++;
      }
    });
  });

  let productiveDay = 'None';
  let maxCompleted = 0;
  Object.keys(dayCounts).forEach(day => {
    if (dayCounts[day] > maxCompleted) {
      maxCompleted = dayCounts[day];
      productiveDay = day;
    }
  });

  // 4. Mood Trend (Average mood for current month)
  const moods = await Mood.find({
    user_id: userId,
    date: { $gte: startOfMonth, $lte: endOfMonth }
  });

  let moodTrend = 'Neutral';
  if (moods.length > 0) {
    const totalMood = moods.reduce((acc, curr) => acc + curr.mood, 0);
    const avgMood = totalMood / moods.length;

    if (avgMood >= 4.5) moodTrend = 'Radiant ✨';
    else if (avgMood >= 3.8) moodTrend = 'Happy 🌸';
    else if (avgMood >= 3.0) moodTrend = 'Calm 😌';
    else if (avgMood >= 2.0) moodTrend = 'Struggling 😕';
    else moodTrend = 'Sad 😢';
  }

  return {
    completedGoals: completedGoalsCount || 0,
    streak: streak || 0,
    productiveDay: maxCompleted > 0 ? productiveDay : 'None',
    productiveDayCount: maxCompleted,
    moodTrend
  };
};

module.exports = { calculateWrapUpStats };
