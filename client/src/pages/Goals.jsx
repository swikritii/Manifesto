import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import GoalCard from '../components/Goals/GoalCard';
import { getGoals, createGoal } from '../api/goals';

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('travel');
  const [deadline, setDeadline] = useState('');
  const [theme, setTheme] = useState('pink');

  useEffect(() => {
    const fetchGoalsData = async () => {
      try {
        const fetchedGoals = await getGoals();
        setGoals(fetchedGoals);
      } catch (error) {
        console.error('Failed to load goals:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchGoalsData();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!title || !category) return;

    try {
      const newGoal = await createGoal({
        title,
        category,
        deadline: deadline || null,
        theme
      });
      setGoals([newGoal, ...goals]);
      setIsModalOpen(false);
      
      // Reset form
      setTitle('');
      setCategory('travel');
      setDeadline('');
      setTheme('pink');
    } catch (error) {
      console.error('Failed to create goal:', error);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center text-pink-400">
        Loading your goals...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-text-heading dark:text-lavender-50 mb-2">
          My Goals <span className="text-pink-400">✦</span>
        </h1>
        <p className="text-text-body text-lg">Every big achievement starts with a single step.</p>
      </div>

      {goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      ) : (
        <div className="p-16 bg-white dark:bg-white/5 border border-pink-50 dark:border-white/10 rounded-3xl text-center max-w-md mx-auto">
          <p className="text-text-muted text-lg mb-6">No goals created yet. Start drafting your future today!</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-lavender-400 text-white font-bold py-3.5 px-8 rounded-full hover:bg-lavender-500 transition-all shadow-md"
          >
            Create Your First Goal
          </button>
        </div>
      )}

      {/* Floating Add Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-10 right-10 w-16 h-16 bg-pink-400 hover:bg-pink-500 text-white rounded-full shadow-lg shadow-pink-200 dark:shadow-pink-900/40 flex items-center justify-center z-40 transition-colors"
      >
        <Plus size={32} />
      </motion.button>

      {/* Goal Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/20 dark:bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-night-bg rounded-3xl p-8 shadow-2xl border border-pink-100 dark:border-white/10"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-text-muted hover:text-text-heading transition-colors"
              >
                <X size={24} />
              </button>
              
              <h2 className="text-2xl font-bold mb-6 text-text-heading dark:text-lavender-50">Draft a new goal ✦</h2>
              
              <form className="space-y-4" onSubmit={handleCreateGoal}>
                <div>
                  <label className="block text-sm font-medium text-text-body dark:text-lavender-200 mb-1">Title</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Travel to Japan" 
                    className="w-full px-4 py-3 bg-cream dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-2xl focus:outline-none focus:border-pink-400 text-text-heading dark:text-lavender-50" 
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-body dark:text-lavender-200 mb-1">Category</label>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 bg-cream dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-2xl focus:outline-none focus:border-pink-400 text-text-heading dark:text-lavender-50 appearance-none"
                    >
                      <option value="travel">Travel</option>
                      <option value="health">Health</option>
                      <option value="career">Career</option>
                      <option value="money">Money</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-body dark:text-lavender-200 mb-1">Deadline Date</label>
                    <input 
                      type="date" 
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-4 py-3 bg-cream dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-2xl focus:outline-none focus:border-pink-400 text-text-heading dark:text-lavender-50" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-body dark:text-lavender-200 mb-2">Color Theme</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="theme" 
                        value="pink" 
                        checked={theme === 'pink'} 
                        onChange={() => setTheme('pink')}
                        className="hidden peer" 
                      />
                      <div className="w-8 h-8 rounded-full bg-pink-400 border-2 border-transparent peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-pink-400 dark:peer-checked:ring-offset-night-bg transition-all"></div>
                      <span className="text-sm font-medium text-text-muted peer-checked:text-text-heading dark:peer-checked:text-lavender-100">Pink</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="theme" 
                        value="lavender" 
                        checked={theme === 'lavender'} 
                        onChange={() => setTheme('lavender')}
                        className="hidden peer" 
                      />
                      <div className="w-8 h-8 rounded-full bg-lavender-400 border-2 border-transparent peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-lavender-400 dark:peer-checked:ring-offset-night-bg transition-all"></div>
                      <span className="text-sm font-medium text-text-muted peer-checked:text-text-heading dark:peer-checked:text-lavender-100">Lavender</span>
                    </label>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-lavender-400 hover:bg-lavender-500 focus:outline-none focus:ring-4 focus:ring-lavender-200 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-lavender-200 dark:shadow-lavender-900/40 mt-6"
                >
                  Save Goal
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
