import React, { useState, useEffect, useContext } from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Sparkles, Calendar as CalendarIcon, CheckCircle2, Circle } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { AuthContext } from '../context/AuthContext';
import GoalCard from '../components/Goals/GoalCard';
import { getGoals, toggleTask } from '../api/goals';
import { logMood, getMonthlyMoods } from '../api/moods';

const MOODS = [
  { value: 1, emoji: '😢', name: 'sad', color: 'bg-coral-100 hover:bg-coral-200 border-coral-300' },
  { value: 2, emoji: '😕', name: 'down', color: 'bg-amber-50 hover:bg-amber-100 border-amber-200' },
  { value: 3, emoji: '😐', name: 'okay', color: 'bg-gray-50 hover:bg-gray-100 border-gray-200' },
  { value: 4, emoji: '🙂', name: 'calm', color: 'bg-lavender-50 hover:bg-lavender-100 border-lavender-200' },
  { value: 5, emoji: '✨', name: 'happy', color: 'bg-pink-50 hover:bg-pink-100 border-pink-200' },
];

export default function Dashboard() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addBubble } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  const today = new Date();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [fetchedGoals, fetchedMoods] = await Promise.all([
          getGoals(),
          getMonthlyMoods().catch(() => [])
        ]);
        
        setGoals(fetchedGoals);

        // Check if user already logged mood today
        const todayStr = format(today, 'yyyy-MM-dd');
        const todayMood = fetchedMoods.find(m => format(new Date(m.date), 'yyyy-MM-dd') === todayStr);
        if (todayMood) {
          setSelectedMood(todayMood.mood);
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleMoodSelect = async (val) => {
    setSelectedMood(val);
    try {
      await logMood(val);
      addBubble(`Mood logged! Hope you have a wonderful day ✦`);
    } catch (error) {
      console.error('Failed to log mood:', error);
    }
  };

  const handleTaskToggle = async (goalId, taskId, currentIsDone) => {
    try {
      await toggleTask(goalId, taskId, !currentIsDone);
      
      // Update goals locally to trigger visual updates
      setGoals(prevGoals => prevGoals.map(goal => {
        if (goal.id === goalId) {
          const updatedTasks = goal.tasks.map(task => {
            if (task.id === taskId) {
              return { ...task, isDone: !currentIsDone, completed_at: !currentIsDone ? new Date() : null };
            }
            return task;
          });
          const isCompleted = updatedTasks.length > 0 && updatedTasks.every(t => t.isDone);
          return { ...goal, tasks: updatedTasks, is_completed: isCompleted };
        }
        return goal;
      }));

      if (!currentIsDone) {
        addBubble('Task completed! Keep it up! ✦');
      }
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center text-pink-400">
        Loading your dashboard...
      </div>
    );
  }

  // Slice first 2 goals for display on dashboard
  const activeGoals = goals.filter(g => !g.is_completed).slice(0, 2);

  // Compile daily tasks from goals (e.g. up to 5 incomplete tasks)
  const dailyTasks = [];
  goals.forEach(goal => {
    goal.tasks.forEach(task => {
      if (!task.isDone) {
        dailyTasks.push({
          id: task.id,
          goalId: goal.id,
          title: task.title,
          isDone: false,
          goalTitle: goal.title
        });
      }
    });
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-6xl mx-auto space-y-8"
    >
      {/* Header Row */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-text-heading mb-2">
            Hello, {user?.name || 'Dreamer'} <span className="text-pink-400">✦</span>
          </h1>
          <p className="text-text-body text-lg">Let's make today beautiful.</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-white/10 px-4 py-2 rounded-full shadow-sm border border-pink-100 dark:border-white/10">
          <CalendarIcon size={18} className="text-pink-400" />
          <span className="font-medium text-text-heading dark:text-lavender-50">
            {format(today, 'EEEE, MMMM do')}
          </span>
        </div>
      </div>

      {/* Affirmation Banner */}
      <div className="bg-gradient-to-r from-lavender-100 to-lavender-50 dark:from-lavender-600/30 dark:to-lavender-400/20 rounded-2xl p-6 border border-lavender-200 dark:border-lavender-400/30 flex items-center gap-4 relative overflow-hidden">
        <div className="w-12 h-12 rounded-full bg-white/70 dark:bg-white/20 flex items-center justify-center flex-shrink-0 z-10 shadow-sm">
          <Sparkles className="text-lavender-600 dark:text-lavender-200" size={24} />
        </div>
        <div className="z-10">
          <h3 className="text-sm font-bold text-lavender-600/70 dark:text-lavender-200/70 uppercase tracking-wider mb-1">Today's Affirmation</h3>
          <p className="text-xl text-text-heading dark:text-lavender-50 font-medium">I am capable of achieving everything I set my mind to.</p>
        </div>
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/30 dark:bg-white/5 rounded-full blur-2xl"></div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content: Goals */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Active Goals</h2>
              <a href="/goals" className="text-sm text-pink-400 hover:text-pink-600 font-medium transition-colors">View all</a>
            </div>
            {activeGoals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeGoals.map(goal => (
                  <GoalCard key={goal.id} goal={goal} />
                ))}
              </div>
            ) : (
              <div className="p-10 bg-white dark:bg-white/5 border border-pink-50 dark:border-white/10 rounded-2xl text-center">
                <p className="text-text-muted mb-4">No active goals found. Let's create some!</p>
                <a href="/goals" className="bg-lavender-400 text-white font-bold py-2 px-6 rounded-full hover:bg-lavender-500 transition-colors">Draft Goal</a>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Space: Mood & Tasks */}
        <div className="space-y-8">
          
          {/* Mood Row */}
          <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm border border-pink-50 dark:border-white/5">
            <h3 className="font-bold text-lg mb-4">How are you feeling?</h3>
            <div className="flex justify-between gap-2">
              {MOODS.map(m => (
                <button
                  key={m.value}
                  onClick={() => handleMoodSelect(m.value)}
                  className={`w-12 h-12 text-2xl flex items-center justify-center rounded-full transition-all duration-300 border-2
                    ${selectedMood === m.value 
                      ? 'border-pink-400 shadow-[0_0_15px_rgba(232,122,175,0.4)] scale-110 bg-white dark:bg-night-bg z-10' 
                      : 'border-transparent bg-cream dark:bg-white/10 hover:bg-pink-50 hover:scale-105 opacity-70 hover:opacity-100'
                    }
                  `}
                  title={m.name}
                >
                  {m.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Tasks Checkbox List */}
          <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm border border-pink-50 dark:border-white/5">
            <h3 className="font-bold text-lg mb-4">Today's Tasks</h3>
            {dailyTasks.length > 0 ? (
              <div className="space-y-3">
                {dailyTasks.slice(0, 5).map(task => (
                  <div 
                    key={task.id} 
                    className={`flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer border border-transparent
                      ${task.isDone ? 'bg-cream/50 dark:bg-white/5' : 'bg-cream dark:bg-white/10 hover:border-pink-100 dark:hover:border-white/10'}
                    `}
                    onClick={() => handleTaskToggle(task.goalId, task.id, task.isDone)}
                  >
                    <button className="flex-shrink-0 mt-0.5 text-pink-400 transition-transform active:scale-90">
                      {task.isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                    </button>
                    <div>
                      <p className={`text-sm font-medium transition-all ${task.isDone ? 'line-through text-text-muted' : 'text-text-heading dark:text-lavender-50'}`}>
                        {task.title}
                      </p>
                      <p className="text-xs text-text-muted mt-0.5">{task.goalTitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-muted text-sm text-center py-4">No tasks pending for today!</p>
            )}
          </div>
        </div>
        
      </div>
    </motion.div>
  );
}
