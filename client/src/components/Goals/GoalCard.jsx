import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { toggleTask } from '../../api/goals';

const CircularProgress = ({ percent, colorClass }) => {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 48 48">
        <circle
          className="text-gray-100 dark:text-white/5"
          strokeWidth="4"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="24"
          cy="24"
        />
        <motion.circle
          className={colorClass}
          strokeWidth="4"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: "easeOut" }}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="24"
          cy="24"
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-text-heading dark:text-lavender-50">
        {Math.round(percent)}%
      </span>
    </div>
  );
};

export default function GoalCard({ goal }) {
  // Goal shape: { id, title, category, theme, deadline, tasks: [] }
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (goal && goal.tasks) {
      setTasks(goal.tasks.slice(0, 3));
    }
  }, [goal]);
  
  const totalTasks = goal.tasks ? goal.tasks.length : 0;
  const currentTotalCompleted = tasks.filter(t => t.isDone).length + (goal.tasks ? goal.tasks.slice(3).filter(t => t.isDone).length : 0);
  const percent = totalTasks === 0 ? 0 : (currentTotalCompleted / totalTasks) * 100;

  const daysLeft = goal.deadline ? differenceInDays(new Date(goal.deadline), new Date()) : 0;
  
  const isPinkTheme = goal.theme === 'pink';
  const themeAccent = isPinkTheme ? 'bg-pink-400' : 'bg-lavender-400';
  const themeBorder = isPinkTheme ? 'border-pink-400' : 'border-lavender-400';
  const themeText = isPinkTheme ? 'text-pink-500' : 'text-lavender-500';
  const themePill = isPinkTheme ? 'bg-pink-50 text-pink-600' : 'bg-lavender-50 text-lavender-600';

  let countdownColor = 'text-text-muted';
  if (daysLeft <= 3) countdownColor = 'text-red-400 font-bold';
  else if (daysLeft <= 7) countdownColor = 'text-amber-400 font-medium';
  else if (daysLeft <= 14) countdownColor = themeText;

  const handleTaskToggle = async (taskId, currentIsDone) => {
    try {
      await toggleTask(goal.id, taskId, !currentIsDone);
      
      setTasks(prevTasks => prevTasks.map(t => {
        if (t.id === taskId) {
          if (!currentIsDone) {
            // Trigger confetti
            const rect = document.getElementById(`goal-${goal.id}`).getBoundingClientRect();
            confetti({
              particleCount: 40,
              spread: 50,
              origin: { 
                x: (rect.left + rect.width / 2) / window.innerWidth,
                y: (rect.top + rect.height / 2) / window.innerHeight
              },
              colors: ['#FFB3D1', '#E87AAF', '#CEBFFF']
            });
          }
          return { ...t, isDone: !currentIsDone };
        }
        return t;
      }));
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  return (
    <motion.div 
      id={`goal-${goal.id}`}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`bg-white dark:bg-white/5 rounded-2xl border-t-[3px] ${themeBorder} shadow-sm overflow-hidden flex flex-col`}
    >
      <div className="p-5 flex-1">
        <div className="flex justify-between items-start mb-3">
          <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${themePill} dark:bg-white/10 dark:text-lavender-100`}>
            {goal.category}
          </span>
          <CircularProgress percent={percent} colorClass={themeText} />
        </div>
        
        <h3 className="text-xl font-bold text-text-heading dark:text-lavender-50 mb-1 leading-tight">{goal.title}</h3>
        
        <div className="flex items-center gap-1.5 text-xs mb-4">
          <Clock size={12} className={countdownColor} />
          <span className={countdownColor}>{daysLeft >= 0 ? `${daysLeft} days left` : 'Passed'}</span>
        </div>

        {/* Animated Progress Bar linear */}
        <div className="w-full h-1.5 bg-gray-100 dark:bg-white/10 rounded-full mb-4 overflow-hidden">
          <motion.div 
            className={`h-full ${themeAccent}`} 
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>

        {/* Tasks List */}
        <div className="space-y-2">
          {tasks.map(task => (
            <div 
              key={task.id} 
              className="flex items-start gap-2 group cursor-pointer"
              onClick={() => handleTaskToggle(task.id, task.isDone)}
            >
              <button className={`mt-0.5 flex-shrink-0 transition-transform active:scale-90 ${task.isDone ? themeText : 'text-gray-300 dark:text-gray-600 hover:' + themeText}`}>
                {task.isDone ? <CheckCircle2 size={16} /> : <Circle size={16} />}
              </button>
              <span className={`text-sm line-clamp-1 transition-all ${task.isDone ? 'line-through text-text-muted' : 'text-text-body dark:text-lavender-100'}`}>
                {task.title}
              </span>
            </div>
          ))}
          {totalTasks > 3 && (
            <p className="text-xs text-text-muted pl-6 pt-1">
              + {totalTasks - 3} more tasks
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
