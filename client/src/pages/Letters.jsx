import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Calendar, Sparkles, Clock, Plus, ArrowLeft } from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import confetti from 'canvas-confetti';
import { getLetters, createLetter, revealLetter } from '../api/letters';

export default function Letters() {
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isWriting, setIsWriting] = useState(false);
  const [content, setContent] = useState('');
  const [revealDate, setRevealDate] = useState('');

  // Selected letter for full view
  const [selectedLetter, setSelectedLetter] = useState(null);

  const fetchLettersData = async () => {
    try {
      const data = await getLetters();
      setLetters(data);
    } catch (error) {
      console.error('Failed to load letters:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLettersData();
  }, []);

  const handleSealLetter = async (e) => {
    e.preventDefault();
    if (!content || !revealDate) return;

    try {
      const newLetter = await createLetter(content, revealDate);
      setLetters([newLetter, ...letters]);
      setIsWriting(false);
      setContent('');
      setRevealDate('');
    } catch (error) {
      console.error('Failed to seal letter:', error);
    }
  };

  const handleOpenLetter = async (letter) => {
    if (!letter.isReadyToOpen && !letter.is_revealed) return;

    // If already revealed, just display it
    if (letter.is_revealed) {
      setSelectedLetter(letter);
      return;
    }

    // Call API to break seal and reveal
    try {
      const revealed = await revealLetter(letter.id);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFB3D1', '#E87AAF', '#F5F0FF']
      });
      
      // Update letter in list
      setLetters(prev => prev.map(l => l.id === letter.id ? revealed : l));
      setSelectedLetter(revealed);
    } catch (error) {
      console.error('Failed to break seal:', error);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center text-pink-400">
        Loading letters...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-20 pt-8" style={{ minHeight: '80vh' }}>
      
      {/* Import handwriting font */}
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

      <AnimatePresence mode="wait">
        
        {/* DETAIL VIEW */}
        {selectedLetter && (
          <motion.div 
            key="detail"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center"
          >
            <button 
              onClick={() => setSelectedLetter(null)}
              className="mb-6 flex items-center gap-2 text-text-muted hover:text-text-heading self-start transition-colors"
            >
              <ArrowLeft size={18} /> Back to Letters
            </button>

            <div className="w-full max-w-2xl parchment rounded-sm p-12 md:p-16 relative border border-[#e4cba9] shadow-2xl">
              <div className="absolute top-0 right-10 w-16 h-32 bg-red-400/20 mix-blend-multiply rounded-full blur-xl"></div>
              
              <div className="flex justify-between items-end mb-8 border-b-2 border-gray-200 pb-4">
                <h3 className="handwriting text-4xl text-gray-800">Dear Future Me,</h3>
                <span className="text-sm text-gray-400 font-serif italic">Sealed on {format(new Date(selectedLetter.created_at), 'MM/dd/yyyy')}</span>
              </div>
              
              <div className="handwriting text-3xl text-gray-700 leading-relaxed whitespace-pre-wrap">
                {selectedLetter.content}
              </div>

              <div className="mt-16 text-right">
                <p className="handwriting text-2xl text-gray-600">With love,</p>
                <p className="handwriting text-3xl text-gray-800 font-bold">Past You</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* WRITE STATE */}
        {isWriting && !selectedLetter && (
          <motion.div 
            key="write"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <button 
              onClick={() => setIsWriting(false)}
              className="flex items-center gap-2 text-text-muted hover:text-text-heading transition-colors"
            >
              <ArrowLeft size={18} /> Cancel
            </button>

            <div className="flex flex-col md:flex-row gap-8">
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
                    min={new Date().toISOString().split('T')[0]}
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
            </div>
          </motion.div>
        )}

        {/* LIST STATE */}
        {!isWriting && !selectedLetter && (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-10"
          >
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold flex items-center gap-3 text-text-heading dark:text-lavender-50 mb-2">
                  Dear Future Me <Mail className="text-pink-400" size={32} />
                </h1>
                <p className="text-text-body text-lg">Send your hopes and dreams into the future.</p>
              </div>
              <button 
                onClick={() => setIsWriting(true)}
                className="bg-pink-400 hover:bg-pink-500 text-white font-bold py-3 px-6 rounded-full shadow-md transition-colors flex items-center gap-2"
              >
                <Plus size={18} /> Write Letter
              </button>
            </div>

            {letters.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4">
                {letters.map((letter) => {
                  const daysLeft = differenceInDays(new Date(letter.revealDate), today);
                  return (
                    <div 
                      key={letter.id} 
                      onClick={() => handleOpenLetter(letter)}
                      className={`relative h-56 bg-cream border-2 border-pink-100 rounded-2xl shadow-md flex items-center justify-center flex-col transition-all duration-300 
                        ${letter.isReadyToOpen || letter.is_revealed 
                          ? 'cursor-pointer hover:scale-105 border-pink-300 hover:shadow-lg' 
                          : 'opacity-75'}`}
                    >
                      {/* Envelope Flap visual */}
                      <div className="absolute top-0 left-0 right-0 h-1/2 bg-pink-100/50 envelope-flap z-10 border-b border-pink-200 rounded-t-2xl"></div>
                      
                      {/* Wax Seal */}
                      <div className={`absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full z-20 shadow-sm flex items-center justify-center border-4 
                        ${letter.is_revealed ? 'bg-lavender-400 border-lavender-500' : 'bg-red-400 border-red-500'}`}>
                        {letter.is_revealed ? <Sparkles size={16} className="text-white" /> : <Lock size={16} className="text-white" />}
                      </div>

                      <div className="mt-14 z-0 flex flex-col items-center p-4">
                        {letter.is_revealed ? (
                          <>
                            <h3 className="text-md font-bold text-lavender-600 mt-4">Envelope Opened</h3>
                            <p className="text-xs text-text-muted mt-1">Reveal date: {format(new Date(letter.revealDate), 'MM/dd/yyyy')}</p>
                          </>
                        ) : letter.isReadyToOpen ? (
                          <>
                            <h3 className="text-md font-bold text-pink-500 mt-4 animate-pulse">Ready to Open!</h3>
                            <p className="text-xs text-pink-400 font-semibold">Click to break the seal</p>
                          </>
                        ) : (
                          <>
                            <h3 className="text-md font-bold text-text-heading mt-4">To: Future Me</h3>
                            <p className="text-xs font-semibold flex items-center gap-1 text-lavender-500 bg-lavender-50 px-2 py-0.5 rounded-full mt-1">
                              <Clock size={12}/> {daysLeft > 0 ? `${daysLeft} days left` : '0 days left'}
                            </p>
                            <p className="text-[10px] text-text-muted mt-2">Reveal date: {format(new Date(letter.revealDate), 'MM/dd/yyyy')}</p>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-16 bg-white dark:bg-white/5 border border-pink-50 dark:border-white/10 rounded-3xl text-center max-w-md mx-auto">
                <p className="text-text-muted text-lg mb-6">You haven't written any letters to the future yet.</p>
                <button 
                  onClick={() => setIsWriting(true)}
                  className="bg-lavender-400 text-white font-bold py-3.5 px-8 rounded-full hover:bg-lavender-500 transition-colors"
                >
                  Write Your First Letter
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
