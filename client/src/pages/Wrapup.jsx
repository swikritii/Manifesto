import React, { useState, useEffect, useRef, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import { Download, ChevronRight, ChevronLeft, Sparkles, Star, Flame, Trophy, Heart } from 'lucide-react';
import { getWrapupStats } from '../api/goals';
import { AuthContext } from '../context/AuthContext';

export default function Wrapup() {
  const { user } = useContext(AuthContext);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const wrapRef = useRef(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const wrapStats = await getWrapupStats();
        setStats(wrapStats);
      } catch (error) {
        console.error('Failed to load wrapup stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const nextSlide = () => {
    if (currentIndex < WRAP_DATA.length - 1) setCurrentIndex(c => c + 1);
  };

  const prevSlide = () => {
    if (currentIndex > 0) setCurrentIndex(c => c - 1);
  };

  const handleShare = async () => {
    if (!wrapRef.current) return;
    try {
      const canvas = await html2canvas(wrapRef.current, { scale: 2 });
      const link = document.createElement('a');
      link.download = `manifesto-wrap-${currentIndex + 1}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center text-pink-400">
        Composing your monthly wrap...
      </div>
    );
  }

  const WRAP_DATA = [
    {
      id: 1,
      title: "Goals Crushed",
      value: stats ? stats.completedGoals.toString() : "0",
      subtitle: stats && stats.completedGoals > 0 
        ? "You accomplished a lot this month!" 
        : "Every goal starts with small actions. Let's make it happen!",
      icon: Trophy,
      bg: "bg-gradient-to-br from-pink-400 to-pink-600",
      textColor: "text-white"
    },
    {
      id: 2,
      title: "Best Streak",
      value: stats ? `${stats.streak} Days` : "0 Days",
      subtitle: "Consistency is your superpower.",
      icon: Flame,
      bg: "bg-gradient-to-br from-amber-400 to-orange-500",
      textColor: "text-white"
    },
    {
      id: 3,
      title: "Most Productive Day",
      value: stats && stats.productiveDay !== 'None' ? stats.productiveDay : "Starting Out",
      subtitle: stats && stats.productiveDay !== 'None' 
        ? `You completed most of your tasks on ${stats.productiveDay}s.`
        : "Complete tasks throughout the week to see your peak day!",
      icon: Star,
      bg: "bg-gradient-to-br from-lavender-400 to-lavender-600",
      textColor: "text-white"
    },
    {
      id: 4,
      title: "Mood Trend",
      value: stats ? stats.moodTrend : "Neutral",
      subtitle: "Your average mood trend for this month.",
      icon: Heart,
      bg: "bg-gradient-to-br from-coral-400 to-pink-500",
      textColor: "text-white"
    },
    {
      id: 5,
      title: "Ready for next month?",
      value: `Keep going, ${user?.name || 'Dreamer'}`,
      subtitle: "We believe in you and your dreams.",
      icon: Sparkles,
      bg: "bg-gradient-to-br from-night-bg to-purple-900 border-2 border-amber-300 font-serif",
      textColor: "text-lavender-50"
    }
  ];

  const currentSlide = WRAP_DATA[currentIndex];
  const Icon = currentSlide.icon;

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[80vh]">
      
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2 text-text-heading dark:text-lavender-50">
          Your Monthly Wrap <Star className="text-pink-400" />
        </h1>
        <p className="text-text-muted mt-2">Swipe through your achievements.</p>
      </div>

      <div className="relative w-full max-w-sm" style={{ aspectRatio: '9/16' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            ref={wrapRef}
            className={`absolute inset-0 rounded-[3rem] p-10 flex flex-col justify-between shadow-2xl ${currentSlide.bg} ${currentSlide.textColor}`}
          >
            {/* Top info and dots */}
            <div>
              <div className="flex justify-center gap-1.5 mb-8">
                {WRAP_DATA.map((_, idx) => (
                  <div key={idx} className={`h-1 rounded-full ${idx === currentIndex ? 'w-6 bg-white' : 'w-2 bg-white/30'} transition-all`} />
                ))}
              </div>
              <h3 className="text-xl font-medium tracking-wide uppercase opacity-90">{currentSlide.title}</h3>
            </div>
            
            {/* Center Value */}
            <div className="flex flex-col items-center justify-center -mt-10">
              <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-8 shadow-inner">
                <Icon size={48} className="text-white drop-shadow-md" />
              </div>
              <h2 className="text-5xl font-bold text-center leading-tight drop-shadow-lg">{currentSlide.value}</h2>
            </div>
            
            {/* Bottom Subtitle */}
            <div className="mb-4 text-center border-t border-white/20 pt-6">
              <p className="text-lg font-medium opacity-90">{currentSlide.subtitle}</p>
            </div>
          </motion.div>
        </AnimatePresence>
        
        {/* Navigation Layers (invisible clickable areas for snap feel) */}
        <div className="absolute inset-y-0 left-0 w-1/3 cursor-w-resize z-10" onClick={prevSlide}></div>
        <div className="absolute inset-y-0 right-0 w-2/3 cursor-e-resize z-10" onClick={nextSlide}></div>

        {/* Buttons (absolute positioned outside) */}
        <button 
          onClick={prevSlide}
          disabled={currentIndex === 0}
          className="absolute -left-16 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/50 dark:bg-black/30 backdrop-blur flex items-center justify-center text-text-heading dark:text-white disabled:opacity-0 transition-opacity z-20 hover:bg-white dark:hover:bg-white/20"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={nextSlide}
          disabled={currentIndex === WRAP_DATA.length - 1}
          className="absolute -right-16 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/50 dark:bg-black/30 backdrop-blur flex items-center justify-center text-text-heading dark:text-white disabled:opacity-0 transition-opacity z-20 hover:bg-white dark:hover:bg-white/20"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      <div className="mt-10">
        <button 
          onClick={handleShare}
          className="bg-white dark:bg-white/10 hover:bg-pink-50 dark:hover:bg-white/20 border border-pink-100 dark:border-white/10 text-pink-600 dark:text-pink-400 font-bold py-3 px-6 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
        >
          <Download size={20} /> Share Wrap
        </button>
      </div>

    </div>
  );
}
