import React, { useState, useEffect, useRef } from 'react';
import { DndContext, useDraggable } from '@dnd-kit/core';
import { restrictToParentElement } from '@dnd-kit/modifiers';
import html2canvas from 'html2canvas';
import { Download, Sparkles, X, Plus, Image as ImageIcon, Smile, Type, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getBoardItems, createBoardItem, updateBoardItem, deleteBoardItem } from '../api/board';

const EMOJIS = ['🦋', '🌸', '✨', '🍄', '🎀', '🧸', '🍓', '🍀', '🌈', '🪐', '💫', '🤍'];
const QUOTES = [
  'Believe you can and you are halfway there.',
  'Make it happen. Shock everyone.',
  'Grow through what you go through.',
  'Your potential is endless.',
  'Dream big, work hard, stay focused.'
];
const TAG_COLORS = [
  { name: 'pink', class: 'bg-pink-100 text-pink-700 border-pink-200' },
  { name: 'lavender', class: 'bg-lavender-100 text-lavender-700 border-lavender-200' },
  { name: 'mint', class: 'bg-teal-100 text-teal-700 border-teal-200' },
  { name: 'yellow', class: 'bg-amber-100 text-amber-700 border-amber-200' }
];

const DraggableItem = ({ id, position, item, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    data: item
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, left: position.x, top: position.y, position: 'absolute' }}
      {...listeners}
      {...attributes}
      className={`cursor-grab active:cursor-grabbing hover:z-50 transition-shadow group ${
        item.type === 'quote' ? 'p-6 rounded-xl shadow-lg font-medium max-w-xs rotate-[2deg] hover:rotate-0 transition-transform bg-white/90 dark:bg-night-bg/90 backdrop-blur-sm' 
        : item.type === 'image' ? 'rounded-md shadow-md p-2 bg-white/50 backdrop-blur-sm -rotate-[2deg] hover:rotate-0 transition-transform'
        : item.type === 'tag' ? 'drop-shadow-sm hover:scale-105 transition-transform'
        : 'drop-shadow-lg hover:scale-110 transition-transform'
      }`}
    >
      <button 
        onPointerDown={(e) => e.stopPropagation()} 
        onClick={(e) => {
          e.stopPropagation();
          onDelete(id);
        }}
        className="absolute -top-2 -right-2 bg-red-400 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-500 z-50 cursor-pointer"
        title="Remove Item"
      >
        <X size={12} />
      </button>

      {item.type === 'quote' && (
        <div className="text-pink-700 dark:text-pink-300 text-lg font-serif italic text-center">
          "{item.content}"
        </div>
      )}
      {item.type === 'image' && (
        <img src={item.url} alt="vision" className="w-48 h-auto rounded-sm pointer-events-none" />
      )}
      {item.type === 'sticker' && (
        <div className="text-5xl filter drop-shadow-md pointer-events-none select-none">
          {item.emoji}
        </div>
      )}
      {item.type === 'tag' && (
        <div className={`px-4 py-2 rounded-full border-2 font-bold text-sm pointer-events-none shadow-sm ${TAG_COLORS.find(c => c.name === item.color)?.class || TAG_COLORS[0].class}`}>
          # {item.content}
        </div>
      )}
    </div>
  );
};

export default function Board() {
  const boardRef = useRef(null);
  const [boardTheme, setBoardTheme] = useState('pattern1');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Element Picker State
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTab, setPickerTab] = useState('stickers'); // stickers, quotes, tags, image
  
  const [tagInput, setTagInput] = useState('');
  const [tagColor, setTagColor] = useState('pink');
  
  const [imgUrl, setImgUrl] = useState('');

  useEffect(() => {
    const fetchBoardData = async () => {
      try {
        const fetchedItems = await getBoardItems();
        setItems(fetchedItems);
      } catch (error) {
        console.error('Failed to load board items:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBoardData();
  }, []);

  const handleDragEnd = async (event) => {
    const { id } = event.active;
    const { delta } = event;

    const matchedItem = items.find(item => item.id === id);
    if (!matchedItem) return;

    const newX = matchedItem.x + delta.x;
    const newY = matchedItem.y + delta.y;

    setItems((prevItems) => 
      prevItems.map((item) => {
        if (item.id === id) {
          return { ...item, x: newX, y: newY };
        }
        return item;
      })
    );

    try {
      await updateBoardItem(id, { x: newX, y: newY });
    } catch (error) {
      console.error('Failed to persist drag coordinate change:', error);
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await deleteBoardItem(id);
      setItems(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Failed to delete board item:', error);
    }
  };

  const handleExport = async () => {
    if (!boardRef.current) return;
    try {
      const canvas = await html2canvas(boardRef.current, { backgroundColor: null });
      const link = document.createElement('a');
      link.download = 'manifesto-vision-board.png';
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  const addItem = async (itemData) => {
    // Default position to center-ish
    const baseItem = {
      ...itemData,
      x: window.innerWidth / 2 - 200 + Math.random() * 100,
      y: window.innerHeight / 2 - 200 + Math.random() * 100
    };

    try {
      const savedItem = await createBoardItem(baseItem);
      setItems([...items, savedItem]);
      setShowPicker(false);
    } catch (error) {
      console.error('Failed to add board item:', error);
    }
  };

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    addItem({ type: 'tag', content: tagInput, color: tagColor });
    setTagInput('');
  };

  const handleAddImage = () => {
    if (!imgUrl.trim()) return;
    addItem({ type: 'image', url: imgUrl });
    setImgUrl('');
  };

  const themeClasses = {
    'pattern1': 'bg-pink-50 dark:bg-pink-900/10 custom-bg-dots',
    'pattern2': 'bg-lavender-50 dark:bg-lavender-900/10 custom-bg-grid',
    'cream': 'bg-cream dark:bg-night-bg',
    'night': 'bg-night-bg custom-bg-stars'
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center text-pink-400">
        Loading vision board...
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col -m-6 p-6 relative">
      <div className="flex justify-between items-center mb-4 px-2">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-text-heading dark:text-lavender-50">
            <Sparkles className="text-pink-400" /> Vision Board
          </h1>
        </div>

        <div className="flex items-center gap-4 bg-white/60 dark:bg-night-bg/60 backdrop-blur-md p-2 rounded-2xl border border-pink-100 dark:border-white/10 shadow-sm z-10">
          <div className="flex items-center gap-2 border-r border-pink-100 dark:border-white/10 pr-4">
            {Object.keys(themeClasses).map(theme => (
              <button 
                key={theme}
                onClick={() => setBoardTheme(theme)}
                className={`w-6 h-6 rounded-full border-2 ${boardTheme === theme ? 'border-pink-400 scale-110' : 'border-transparent opacity-60 hover:opacity-100'} transition-all`}
                style={{ background: theme === 'night' ? '#1A0F2E' : theme === 'cream' ? '#FFF8F2' : theme === 'pattern1' ? '#FFF0F5' : '#F5F0FF' }}
                title={`Theme: ${theme}`}
              />
            ))}
          </div>
          
          <button 
            onClick={() => setShowPicker(!showPicker)} 
            className={`p-2 rounded-xl transition-colors font-medium flex items-center gap-2 ${showPicker ? 'bg-pink-400 text-white shadow-md' : 'hover:bg-pink-50 dark:hover:bg-white/10 text-pink-600 dark:text-pink-400'}`}
          >
            <Plus size={20} /> Add Elements
          </button>
          
          <button onClick={handleExport} className="p-2 hover:bg-pink-50 dark:hover:bg-white/10 text-pink-600 dark:text-pink-400 rounded-xl transition-colors" title="Export Board">
            <Download size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 relative flex overflow-hidden rounded-3xl border-[4px] border-white dark:border-white/5 shadow-inner">
        {/* Element Picker Sidebar Overlay */}
        <AnimatePresence>
          {showPicker && (
            <motion.div 
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute right-4 top-4 bottom-4 w-80 bg-white/90 dark:bg-night-bg/90 backdrop-blur-xl border border-pink-100 dark:border-white/10 rounded-2xl shadow-2xl z-20 flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-pink-50 dark:border-white/5 flex justify-between items-center bg-cream/50 dark:bg-white/5">
                <h3 className="font-bold text-text-heading dark:text-lavender-50">Elements</h3>
                <button onClick={() => setShowPicker(false)} className="p-1 hover:bg-white dark:hover:bg-white/10 rounded-lg text-text-muted transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="flex border-b border-pink-50 dark:border-white/5 p-2 gap-1 bg-cream/30 dark:bg-white/5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'stickers', icon: <Smile size={16}/>, label: 'Emoji' },
                  { id: 'quotes', icon: <Type size={16}/>, label: 'Quote' },
                  { id: 'tags', icon: <Tag size={16}/>, label: 'Tags' },
                  { id: 'image', icon: <ImageIcon size={16}/>, label: 'Image' },
                ].map(t => (
                  <button 
                    key={t.id}
                    onClick={() => setPickerTab(t.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-sm font-medium transition-colors ${pickerTab === t.id ? 'bg-white dark:bg-white/10 shadow-sm text-pink-500' : 'text-text-muted hover:text-text-body'}`}
                  >
                    {t.icon}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {pickerTab === 'stickers' && (
                  <div className="grid grid-cols-4 gap-3">
                    {EMOJIS.map((emoji, idx) => (
                      <button 
                        key={idx}
                        onClick={() => addItem({ type: 'sticker', emoji })}
                        className="text-4xl aspect-square flex items-center justify-center hover:bg-pink-50 dark:hover:bg-white/5 rounded-xl transition-transform hover:scale-110 active:scale-95"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                {pickerTab === 'quotes' && (
                  <div className="space-y-3">
                    {QUOTES.map((quote, idx) => (
                      <button 
                        key={idx}
                        onClick={() => addItem({ type: 'quote', content: quote })}
                        className="w-full text-left p-3 rounded-xl border border-pink-100 dark:border-pink-900/30 hover:border-pink-300 dark:hover:border-pink-500 hover:bg-pink-50 dark:hover:bg-white/5 transition-all text-sm font-serif italic text-text-heading dark:text-lavender-50"
                      >
                        "{quote}"
                      </button>
                    ))}
                  </div>
                )}

                {pickerTab === 'tags' && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Tag Name</label>
                      <input 
                        type="text" 
                        value={tagInput}
                        onChange={e => setTagInput(e.target.value)}
                        placeholder="e.g. Travel, Health"
                        className="w-full bg-cream dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-pink-300"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Color</label>
                      <div className="flex gap-2">
                        {TAG_COLORS.map(c => (
                          <button 
                            key={c.name}
                            onClick={() => setTagColor(c.name)}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${c.class.split(' ')[0]} ${tagColor === c.name ? 'border-gray-800 dark:border-white scale-110' : 'border-transparent'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <button 
                      onClick={handleAddTag}
                      disabled={!tagInput.trim()}
                      className="w-full bg-pink-400 hover:bg-pink-500 text-white font-bold py-2 rounded-xl transition-colors disabled:opacity-50"
                    >
                      Add Tag
                    </button>
                  </div>
                )}

                {pickerTab === 'image' && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Image URL</label>
                      <input 
                        type="url" 
                        value={imgUrl}
                        onChange={e => setImgUrl(e.target.value)}
                        placeholder="https://example.com/image.png"
                        className="w-full bg-cream dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-pink-300 mb-2"
                      />
                      <p className="text-xs text-text-muted">Paste a direct link to an image.</p>
                    </div>
                    <button 
                      onClick={handleAddImage}
                      disabled={!imgUrl.trim()}
                      className="w-full bg-pink-400 hover:bg-pink-500 text-white font-bold py-2 rounded-xl transition-colors disabled:opacity-50"
                    >
                      Add Image
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The Board Canvas */}
        <div className={`flex-1 transition-colors duration-500 ${themeClasses[boardTheme]}`}>
          <DndContext onDragEnd={handleDragEnd} modifiers={[restrictToParentElement]}>
            {items.map((item) => (
              <DraggableItem 
                key={item.id} 
                id={item.id} 
                position={{ x: item.x, y: item.y }} 
                item={item} 
                onDelete={handleDeleteItem}
              />
            ))}
          </DndContext>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-bg-dots {
          background-image: radial-gradient(#FFB3D1 1.5px, transparent 1.5px);
          background-size: 30px 30px;
        }
        .custom-bg-grid {
          background-size: 40px 40px;
          background-image: linear-gradient(to right, rgba(206, 191, 255, 0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(206, 191, 255, 0.2) 1px, transparent 1px);
        }
        .custom-bg-stars {
          background-image: radial-gradient(white, rgba(255,255,255,.2) 2px, transparent 40px),
                            radial-gradient(white, rgba(255,255,255,.15) 1px, transparent 30px),
                            radial-gradient(white, rgba(255,255,255,.1) 2px, transparent 40px),
                            radial-gradient(rgba(255,255,255,.4), rgba(255,255,255,.1) 2px, transparent 30px);
          background-size: 550px 550px, 350px 350px, 250px 250px, 150px 150px; 
          background-position: 0 0, 40px 60px, 130px 270px, 70px 100px;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
