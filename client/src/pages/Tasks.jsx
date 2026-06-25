import React, { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Star, Plus, CheckCircle2, Circle, Sun, Cloud, Moon, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getTasks, createTask, completeTask, deleteTask } from '../api/tasks';
import { AuthContext } from '../context/AuthContext';
import LevelUpModal from '../components/UI/LevelUpModal';

const TIME_ICONS = {
  morning: <Sun size={16} className="text-amber-500" />,
  afternoon: <Cloud size={16} className="text-sky-500" />,
  evening: <Moon size={16} className="text-indigo-500" />,
  anytime: <Star size={16} className="text-pink-400" />
};

export default function Tasks() {
  const { user, setUser } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [periodTab, setPeriodTab] = useState('daily'); // 'daily' or 'monthly'
  const [showForm, setShowForm] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [timePref, setTimePref] = useState('anytime');

  // Level Up Modal State
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(1);

  useEffect(() => {
    fetchTasks();
  }, [periodTab]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await getTasks(periodTab);
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const newTask = await createTask({
        title,
        period: periodTab,
        time_preference: timePref,
        xp_reward: periodTab === 'daily' ? 10 : 50
      });
      setTasks([newTask, ...tasks]);
      setTitle('');
      setShowForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleComplete = async (taskId) => {
    try {
      const data = await completeTask(taskId);
      
      // Update local task
      setTasks(tasks.map(t => t.id === taskId ? data.task : t));
      
      // Update user context
      setUser({ ...user, xp: data.user_xp, level: data.user_level });

      // Confetti effect on click
      const rect = document.getElementById(`task-${taskId}`).getBoundingClientRect();
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { 
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight
        },
        colors: ['#FFB3D1', '#E87AAF', '#CEBFFF']
      });

      // Show level up modal if leveled up
      if (data.leveled_up) {
        setNewLevel(data.user_level);
        setTimeout(() => setShowLevelUp(true), 1000);
      }
      
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (err) {
      console.error(err);
    }
  };

  const xpProgress = user ? (user.xp % 100) : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <LevelUpModal 
        isOpen={showLevelUp} 
        level={newLevel} 
        onClose={() => setShowLevelUp(false)} 
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-bold text-text-heading flex items-center gap-3 mb-2">
            Tasks <Sparkles className="text-pink-400" />
          </h1>
          <p className="text-text-body text-lg">Conquer your day, level up your life.</p>
        </div>

        {/* User Level Display */}
        {user && (
          <div className="bg-white dark:bg-night-bg border border-pink-100 dark:border-pink-900 shadow-sm rounded-2xl p-4 flex items-center gap-4 min-w-[250px]">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-lavender-400 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
              {user.level}
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-sm font-bold text-text-heading dark:text-lavender-50 mb-1">
                <span>XP</span>
                <span className="text-pink-500">{xpProgress} / 100</span>
              </div>
              <div className="w-full h-2 bg-pink-50 dark:bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-pink-400 to-lavender-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-night-bg/50 border border-pink-50 dark:border-white/5 rounded-3xl p-6 shadow-sm">
        
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-pink-50 dark:border-white/10 pb-4">
          <button 
            onClick={() => setPeriodTab('daily')}
            className={`font-bold text-lg transition-colors px-4 py-2 rounded-xl ${periodTab === 'daily' ? 'bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400' : 'text-text-muted hover:text-text-body'}`}
          >
            Daily Quests
          </button>
          <button 
            onClick={() => setPeriodTab('monthly')}
            className={`font-bold text-lg transition-colors px-4 py-2 rounded-xl ${periodTab === 'monthly' ? 'bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400' : 'text-text-muted hover:text-text-body'}`}
          >
            Monthly Epic Quests
          </button>
        </div>

        {/* Task Form Toggle */}
        {!showForm ? (
          <button 
            onClick={() => setShowForm(true)}
            className="w-full border-2 border-dashed border-pink-200 dark:border-pink-800/50 rounded-2xl p-4 text-pink-400 font-bold flex items-center justify-center gap-2 hover:bg-pink-50 dark:hover:bg-pink-900/10 transition-colors mb-6"
          >
            <Plus size={20} /> Add New {periodTab === 'daily' ? 'Quest' : 'Epic Quest'}
          </button>
        ) : (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-cream dark:bg-night-bg border border-pink-100 dark:border-white/10 rounded-2xl p-5 mb-6 space-y-4 shadow-inner"
            onSubmit={handleCreate}
          >
            <div>
              <input 
                type="text" 
                placeholder="What do you want to accomplish?"
                className="w-full bg-white dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-xl px-4 py-3 text-text-heading dark:text-lavender-50 focus:outline-none focus:ring-2 focus:ring-pink-300"
                value={title}
                onChange={e => setTitle(e.target.value)}
                autoFocus
              />
            </div>
            
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {['morning', 'afternoon', 'evening', 'anytime'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTimePref(t)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                      timePref === t 
                        ? 'bg-white dark:bg-white/10 border-pink-300 shadow-sm text-text-heading dark:text-lavender-50' 
                        : 'border-transparent text-text-muted hover:bg-white/50 dark:hover:bg-white/5'
                    }`}
                  >
                    {TIME_ICONS[t]}
                    <span className="capitalize">{t}</span>
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-xl text-text-muted hover:bg-gray-100 dark:hover:bg-white/5 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!title.trim()}
                  className="bg-pink-400 hover:bg-pink-500 text-white px-6 py-2 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                  Create
                </button>
              </div>
            </div>
          </motion.form>
        )}

        {/* Task List */}
        {loading ? (
          <div className="text-center py-10 text-pink-400">Loading quests...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-20 h-20 bg-pink-50 dark:bg-pink-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="text-pink-300" size={32} />
            </div>
            <p className="text-text-muted text-lg">No quests found. Start your journey by adding one above!</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {tasks.map(task => (
                <motion.div 
                  key={task.id}
                  id={`task-${task.id}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`group flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    task.status === 'completed' 
                      ? 'bg-cream/50 dark:bg-white/5 border-transparent' 
                      : 'bg-white dark:bg-night-bg hover:border-pink-200 dark:hover:border-pink-800 border-pink-50 dark:border-white/5 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <button 
                      onClick={() => task.status !== 'completed' && handleComplete(task.id)}
                      className={`flex-shrink-0 transition-transform ${task.status === 'completed' ? 'text-pink-400' : 'text-gray-300 dark:text-gray-600 hover:text-pink-300 hover:scale-110 active:scale-95'}`}
                      disabled={task.status === 'completed'}
                    >
                      {task.status === 'completed' ? <CheckCircle2 size={28} /> : <Circle size={28} />}
                    </button>
                    
                    <div className="flex-1">
                      <h3 className={`font-medium text-lg transition-all ${task.status === 'completed' ? 'text-text-muted line-through' : 'text-text-heading dark:text-lavender-50'}`}>
                        {task.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 opacity-70">
                        <span className="flex items-center gap-1 text-xs text-text-muted bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                          {TIME_ICONS[task.time_preference]} <span className="capitalize">{task.time_preference}</span>
                        </span>
                        <span className="text-xs font-bold text-amber-500 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-md">
                          +{task.xp_reward} XP
                        </span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDelete(task.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-text-muted hover:text-red-400 transition-all rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Delete Task"
                  >
                    <X size={18} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}
