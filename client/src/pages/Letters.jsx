import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Calendar, Sparkles, Clock } from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import confetti from 'canvas-confetti';

export default function Letters() {
  const [content, setContent] = useState('');
  const [revealDate, setRevealDate] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [lockedData, setLockedData] = useState(null);
  const [isReadyToOpen, setIsReadyToOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const handleSealLetter = (e) => {
    e.preventDefault();
    if (!content || !revealDate) return;
    
    const days = differenceInDays(new Date(revealDate), new Date());
    
    setLockedData({ content, revealDate, daysLeft: days });
    setIsLocked(true);
    
    // For demo purposes, if they select today, let them open it immediately!
    if (days <= 0) {
      setIsReadyToOpen(true);
    }
  };

  const handleOpenLetter = () => {
    if (!isReadyToOpen) return;
    setIsUnlocked(true);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FFB3D1', '#E87AAF', '#F5F0FF']
    });
  };

  return (
    <div className="max-w-4xl mx-auto pb-20 pt-8" style={{ minHeight: '80vh' }}>
      
      {/* Import handwriting font just for this component */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&display=swap');
        .handwriting { font-family: 'Caveat', cursive; }
        .parchment {
          background-color: #fbf5e6;
          background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.15' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.08'/%3E%3C/svg%3E");
          box-shadow: 2px 3px 20px rgba(0,0,0,0.05), inset 0 0 60px rgba(228, 203, 169, 0.3);
        }
        .envelope-flap {
          clip-path: polygon(0 0, 50% 50%, 100% 0);
        }
      `}} />

      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold flex items-center justify-center gap-3 text-text-heading dark:text-lavender-50 mb-2">
          Dear Future Me <Mail className="text-pink-400" size={32} />
        </h1>
        <p className="text-text-body text-lg">Send your hopes and dreams into the future.</p>
      </div>

      <AnimatePresence mode="wait">
        
        {/* WRITE STATE */}
        {!isLocked && (
          <motion.div 
            key="write"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col md:flex-row gap-8"
          >
            {/* The Parchment */}
            <div className="flex-1 parchment rounded-sm p-8 md:p-12 relative border border-[#e4cba9]/50 dark:border-white/10 dark:brightness-90">
              <div className="absolute top-0 bottom-0 left-8 w-[1px] bg-red-300/40"></div>
              
              <h3 className="handwriting text-3xl text-gray-800 mb-6 pl-6 pt-4">Dear Future Me,</h3>
              
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Write whatever is in your heart..."
                className="w-full h-96 handwriting text-2xl text-gray-700 bg-transparent resize-none focus:outline-none pl-6 leading-relaxed"
                style={{ 
                  lineHeight: '2rem',
                  backgroundImage: 'linear-gradient(transparent, transparent calc(2rem - 1px), #e4cba9 0px)',
                  backgroundSize: '100% 2rem'
                }}
              />
            </div>

            {/* Controls */}
            <div className="w-full md:w-72 space-y-6">
              <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-pink-50 dark:border-white/5">
                <h4 className="font-bold mb-4 flex items-center gap-2 text-text-heading dark:text-lavender-50">
                  <Calendar size={18} className="text-pink-400" /> Reveal Date
                </h4>
                <input 
                  type="date"
                  value={revealDate}
                  onChange={e => setRevealDate(e.target.value)}
                  className="w-full px-4 py-3 bg-cream dark:bg-opacity-10 border border-pink-100 dark:border-white/10 rounded-2xl focus:outline-none text-text-heading dark:text-lavender-50"
                  min={new Date().toISOString().split('T')[0]} // Cannot pick past
                />
              </div>

              <button 
                onClick={handleSealLetter}
                disabled={!content || !revealDate}
                className="w-full bg-lavender-400 disabled:bg-gray-300 hover:bg-lavender-500 text-white font-bold py-4 rounded-full shadow-lg shadow-lavender-200 dark:shadow-lavender-900 transition-all flex items-center justify-center gap-2"
              >
                <Lock size={20} /> Seal & Send to Future
              </button>
            </div>
          </motion.div>
        )}

        {/* LOCKED ENVELOPE STATE */}
        {isLocked && !isUnlocked && (
          <motion.div 
            key="lock"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className={`relative w-80 h-56 bg-cream border-2 border-pink-100 rounded-lg shadow-xl flex items-center justify-center flex-col transition-transform duration-500 ${isReadyToOpen ? 'cursor-pointer hover:scale-105' : 'opacity-80'}`} onClick={handleOpenLetter}>
              {/* Flap */}
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-pink-100/50 envelope-flap z-10 border-b border-pink-200"></div>
              
              {/* Wax Seal */}
              <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-red-400 rounded-full z-20 shadow-sm flex items-center justify-center border-4 border-red-500">
                <Sparkles size={20} className="text-white" />
              </div>

              <div className="mt-12 z-0 flex flex-col items-center">
                {isReadyToOpen ? (
                  <>
                    <h3 className="text-lg font-bold text-pink-500 mt-4 mb-1">Ready to Open!</h3>
                    <p className="text-sm font-medium text-pink-400 animate-pulse">Click to break the seal</p>
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-bold text-text-muted mt-4 mb-1">To: Future Me</h3>
                    <p className="text-sm font-medium flex items-center gap-1 text-lavender-500 bg-lavender-50 px-3 py-1 rounded-full"><Clock size={14}/> {lockedData?.daysLeft} days remaining</p>
                    <p className="text-xs text-text-muted mt-2">To be opened: {format(new Date(lockedData?.revealDate || new Date()), 'MMMM do, yyyy')}</p>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* UNLOCKED FULL VIEW */}
        {isUnlocked && (
           <motion.div 
            key="open"
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="flex items-center justify-center"
           >
             <div className="w-full max-w-2xl parchment rounded-sm p-12 md:p-16 relative border border-[#e4cba9] shadow-2xl">
              <div className="absolute top-0 right-10 w-16 h-32 bg-red-400/20 mix-blend-multiply rounded-full blur-xl"></div>
              
              <div className="flex justify-between items-end mb-8 border-b-2 border-gray-200 pb-4">
                <h3 className="handwriting text-4xl text-gray-800">Dear Future Me,</h3>
                <span className="text-sm text-gray-400 font-serif italic">Written on D-Day</span>
              </div>
              
              <div className="handwriting text-3xl text-gray-700 leading-relaxed whitespace-pre-wrap">
                {lockedData?.content}
              </div>

              <div className="mt-16 text-right">
                <p className="handwriting text-2xl text-gray-600">With love,</p>
                <p className="handwriting text-3xl text-gray-800 font-bold">Past You</p>
              </div>
             </div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
