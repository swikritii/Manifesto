import React, { useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeContext } from '../../context/ThemeContext';

const MotivationBubbles = () => {
  const { bubbles, removeBubble } = useContext(ThemeContext);

  return (
    <div className="fixed bottom-10 left-0 right-0 pointer-events-none flex flex-col items-center gap-4 z-50">
      <AnimatePresence>
        {bubbles.map((bubble) => (
          <motion.div
            key={bubble.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="pointer-events-auto bg-lavender-100 dark:bg-lavender-600 border border-lavender-200 dark:border-lavender-400 text-text-heading dark:text-lavender-50 px-6 py-3 rounded-full shadow-lg cursor-pointer flex items-center gap-2 max-w-sm text-center"
            onClick={() => removeBubble(bubble.id)}
          >
            <span className="text-sm font-medium">{bubble.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default MotivationBubbles;
