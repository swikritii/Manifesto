import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, Trophy, X } from 'lucide-react';

export default function LevelUpModal({ level, isOpen, onClose }) {
  React.useEffect(() => {
    if (isOpen) {
      const duration = 3 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#FFB3D1', '#E87AAF', '#CEBFFF']
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#FFB3D1', '#E87AAF', '#CEBFFF']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-night-bg/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          className="bg-white dark:bg-night-bg border-2 border-pink-300 dark:border-pink-500 rounded-3xl shadow-2xl p-8 max-w-sm w-full relative text-center overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-pink-100/50 to-lavender-100/50 dark:from-pink-900/20 dark:to-lavender-900/20 pointer-events-none" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-text-muted hover:text-pink-400 transition-colors z-10"
          >
            <X size={24} />
          </button>

          <div className="relative z-10 flex flex-col items-center">
            <div className="w-24 h-24 bg-pink-100 dark:bg-pink-900/40 rounded-full flex items-center justify-center mb-6 shadow-inner border border-pink-200 dark:border-pink-800">
              <Trophy size={48} className="text-pink-500 drop-shadow-md" />
            </div>
            
            <h2 className="text-3xl font-bold text-text-heading dark:text-lavender-50 mb-2 flex items-center gap-2">
              Level Up! <Sparkles className="text-pink-400" />
            </h2>
            <p className="text-lg text-text-body dark:text-text-muted mb-6">
              Amazing work! You've reached <strong className="text-pink-500 text-xl">Level {level}</strong>. Keep the momentum going!
            </p>

            <button 
              onClick={onClose}
              className="w-full bg-gradient-to-r from-pink-400 to-lavender-400 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all active:scale-95"
            >
              Continue Journey ✦
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
