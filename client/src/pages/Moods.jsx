import React, { useState, useEffect } from 'react';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, getDate } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Smile } from 'lucide-react';
import { motion } from 'framer-motion';
import { getMonthlyMoods, logMood } from '../api/moods';

const MOOD_COLORS = {
  0: 'bg-gray-100 dark:bg-white/5 border-transparent text-transparent',
  1: 'bg-coral-100 border-coral-300 text-coral-600 dark:bg-coral-900/30 dark:border-coral-500/50',
  2: 'bg-amber-100 border-amber-300 text-amber-600 dark:bg-amber-900/30 dark:border-amber-500/50',
  3: 'bg-cream border-gray-300 text-gray-600 dark:bg-white/10 dark:border-white/20',
  4: 'bg-lavender-100 border-lavender-300 text-lavender-600 dark:bg-lavender-900/30 dark:border-lavender-500/50',
  5: 'bg-pink-100 border-pink-300 text-pink-600 dark:bg-pink-900/30 dark:border-pink-500/50',
};

const MOODS = [
  { value: 1, emoji: '😢', name: 'sad' },
  { value: 2, emoji: '😕', name: 'down' },
  { value: 3, emoji: '😐', name: 'okay' },
  { value: 4, emoji: '🙂', name: 'calm' },
  { value: 5, emoji: '✨', name: 'happy' },
];

export default function Moods() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');
  const [moodLogs, setMoodLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();

  const fetchMoodData = async () => {
    try {
      const logs = await getMonthlyMoods();
      setMoodLogs(logs);
    } catch (error) {
      console.error('Failed to load monthly mood entries:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMoodData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMood) return;

    try {
      await logMood(selectedMood, note, new Date());
      setNote('');
      setSelectedMood(null);
      // Reload monthly calendar view
      await fetchMoodData();
    } catch (error) {
      console.error('Failed to submit mood entry:', error);
    }
  };

  // Generate calendar days for the current month
  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(today),
    end: endOfMonth(today)
  });

  const monthData = daysInMonth.map((date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const matchedLog = moodLogs.find(log => format(new Date(log.date), 'yyyy-MM-dd') === dateStr);
    
    return {
      date,
      dayNumber: getDate(date),
      mood: matchedLog ? matchedLog.mood : 0,
      formatted: format(date, 'MMM dd'),
      note: matchedLog ? matchedLog.note : ''
    };
  });

  // Data for chart: only show logged entries
  const chartData = monthData
    .filter(d => d.mood > 0)
    .map(d => ({ name: d.formatted, value: d.mood }));

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center text-pink-400">
        Loading mood journal...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="mb-8">
        <h1 className="text-4xl font-bold flex items-center gap-3 text-text-heading dark:text-lavender-50 mb-2">
          Mood Journal <Smile className="text-pink-400" size={32} />
        </h1>
        <p className="text-text-body text-lg">Track your feelings, embrace your journey.</p>
      </div>

      {/* Heatmap & Chart Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Heatmap */}
        <div className="bg-white dark:bg-white/5 rounded-3xl p-8 shadow-sm border border-pink-50 dark:border-white/5">
          <h3 className="font-bold text-xl mb-4 text-text-heading dark:text-lavender-50">This Month</h3>
          <div className="grid grid-cols-7 gap-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
              <div key={d} className="text-center text-xs font-bold text-text-muted mb-2">{d}</div>
            ))}
            {/* offset for first day of month */}
            {Array.from({ length: startOfMonth(today).getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square"></div>
            ))}
            {monthData.map((d, i) => (
              <div 
                key={i} 
                className={`aspect-square rounded-full flex items-center justify-center border text-xs font-medium cursor-help transition-transform hover:scale-110 ${MOOD_COLORS[d.mood]}`}
                title={`${d.formatted}: ${d.mood > 0 ? `${d.mood}/5. Note: ${d.note || 'None'}` : 'No data'}`}
              >
                {d.dayNumber}
              </div>
            ))}
          </div>
        </div>

        {/* Trend Chart */}
        <div className="bg-white dark:bg-white/5 rounded-3xl p-8 shadow-sm border border-pink-50 dark:border-white/5 flex flex-col">
          <h3 className="font-bold text-xl mb-4 text-text-heading dark:text-lavender-50">Mood Trend</h3>
          <div className="flex-1 mt-4 min-h-[200px]">
             {chartData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="name" hide />
                  <YAxis domain={[1, 5]} hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [`${value}/5 Mood`, 'Feeling']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#E87AAF" 
                    strokeWidth={4} 
                    dot={{ r: 6, fill: '#FFB3D1', strokeWidth: 0 }} 
                    activeDot={{ r: 8, fill: '#C45A8E' }}
                  />
                </LineChart>
              </ResponsiveContainer>
             ) : (
               <p className="text-text-muted text-sm text-center py-20">Log some moods to see your monthly trend chart!</p>
             )}
          </div>
        </div>

      </div>

      {/* Entry Form */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gradient-to-br from-pink-50 to-lavender-50 dark:from-night-bg dark:to-lavender-900/10 rounded-3xl p-8 shadow-sm border border-pink-100 dark:border-lavender-500/20"
      >
        <h3 className="font-bold text-2xl mb-6 text-center text-text-heading dark:text-lavender-50">How are you feeling today?</h3>
        
        <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-8">
          <div className="flex justify-between gap-2 px-4 shadow-inner bg-white/50 dark:bg-black/20 p-6 rounded-3xl border border-white dark:border-white/5">
            {MOODS.map(m => (
              <button
                key={m.value}
                type="button"
                onClick={() => setSelectedMood(m.value)}
                className={`w-16 h-16 sm:w-20 sm:h-20 text-3xl sm:text-4xl flex items-center justify-center rounded-2xl transition-all duration-300 border-2
                  ${selectedMood === m.value 
                    ? 'border-pink-400 bg-white dark:bg-white/10 shadow-lg scale-110 rotate-3' 
                    : 'border-transparent hover:bg-white/60 dark:hover:bg-white/10 opacity-70 hover:opacity-100 hover:scale-105'
                  }
                `}
              >
                {m.emoji}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-text-muted px-2">Journal your thoughts (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's on your mind?..."
              rows={4}
              className="w-full bg-white dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-pink-400 placeholder:text-text-muted/50 text-text-heading dark:text-lavender-50 transition-shadow resize-none"
            ></textarea>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!selectedMood}
              className="bg-lavender-400 disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-lavender-500 text-white font-bold py-3 px-8 rounded-2xl shadow-lg shadow-lavender-200 transition-all font-sans"
            >
              Save Entry
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
