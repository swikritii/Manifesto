import React, { useState, useRef } from 'react';
import { DndContext, useDraggable } from '@dnd-kit/core';
import { restrictToParentElement } from '@dnd-kit/modifiers';
import html2canvas from 'html2canvas';
import { Download, Plus, Sparkles, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

// A single Draggable component element wrapper
const DraggableItem = ({ id, position, item }) => {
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
      className={`cursor-grab active:cursor-grabbing hover:z-50 transition-shadow ${
        item.type === 'quote' ? 'p-6 rounded-xl shadow-lg font-medium max-w-xs rotate-[2deg] hover:rotate-0 transition-transform' 
        : item.type === 'image' ? 'rounded-md shadow-md p-2 bg-white/50 backdrop-blur-sm -rotate-[2deg] hover:rotate-0 transition-transform'
        : 'drop-shadow-lg'
      }`}
    >
      {item.type === 'quote' && (
        <div className="bg-pink-100 dark:bg-pink-900 border border-pink-200 dark:border-pink-800 text-pink-700 dark:text-pink-100 p-4 rounded-xl text-lg font-serif">
          "{item.content}"
        </div>
      )}
      {item.type === 'image' && (
        <img src={item.url} alt="vision" className="w-48 h-auto rounded-sm pointer-events-none" />
      )}
      {item.type === 'sticker' && (
        <div className="text-4xl filter drop-shadow-md pointer-events-none select-none">
          {item.emoji}
        </div>
      )}
    </div>
  );
};

export default function Board() {
  const boardRef = useRef(null);
  const [boardTheme, setBoardTheme] = useState('pattern1');
  const [items, setItems] = useState([
    { id: '1', type: 'quote', content: 'Believe you can and you are halfway there.', x: 100, y: 150 },
    { id: '2', type: 'image', url: 'https://images.unsplash.com/photo-1542451313056-b7c8e626645f?q=80&w=300&auto=format&fit=crop', x: 400, y: 100 },
    { id: '3', type: 'sticker', emoji: '✨', x: 300, y: 350 },
    { id: '4', type: 'sticker', emoji: '🌸', x: 600, y: 250 },
    { id: '5', type: 'quote', content: 'Make it happen. Shock everyone.', x: 700, y: 400 }
  ]);

  const handleDragEnd = (event) => {
    const { id } = event.active;
    const { delta } = event;

    setItems((prevItems) => 
      prevItems.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            x: item.x + delta.x,
            y: item.y + delta.y
          };
        }
        return item;
      })
    );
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

  const addRandomItem = () => {
    const newItems = [
      { id: Date.now().toString(), type: 'sticker', emoji: '🦋', x: 200, y: 200 },
      { id: Date.now().toString(), type: 'quote', content: 'You got this!', x: 250, y: 250 }
    ];
    setItems([...items, newItems[Math.floor(Math.random() * newItems.length)]]);
  };

  const themeClasses = {
    'pattern1': 'bg-pink-50 dark:bg-pink-900/10 custom-bg-dots',
    'pattern2': 'bg-lavender-50 dark:bg-lavender-900/10 custom-bg-grid',
    'cream': 'bg-cream dark:bg-night-bg',
    'night': 'bg-night-bg custom-bg-stars'
  };

  return (
    <div className="h-full flex flex-col -m-6 p-6">
      <div className="flex justify-between items-center mb-4 px-2">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-text-heading dark:text-lavender-50">
            <Sparkles className="text-pink-400" /> Vision Board
          </h1>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-4 bg-white/60 dark:bg-night-bg/60 backdrop-blur-md p-2 rounded-2xl border border-pink-100 dark:border-white/10 shadow-sm">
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
          
          <button onClick={addRandomItem} className="p-2 hover:bg-pink-50 dark:hover:bg-white/10 text-pink-600 dark:text-pink-400 rounded-xl transition-colors tooltip" title="Add Random Item">
            <Plus size={20} />
          </button>
          
          <button onClick={handleExport} className="p-2 hover:bg-pink-50 dark:hover:bg-white/10 text-pink-600 dark:text-pink-400 rounded-xl transition-colors" title="Export Board">
            <Download size={20} />
          </button>
        </div>
      </div>

      {/* The Board Canvas */}
      <div 
        ref={boardRef}
        className={`flex-1 rounded-3xl overflow-hidden relative shadow-inner border-[4px] border-white dark:border-white/5 transition-colors duration-500 ${themeClasses[boardTheme]}`}
      >
        <DndContext onDragEnd={handleDragEnd} modifiers={[restrictToParentElement]}>
          {items.map((item) => (
            <DraggableItem 
              key={item.id} 
              id={item.id} 
              position={{ x: item.x, y: item.y }} 
              item={item} 
            />
          ))}
        </DndContext>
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
      `}} />
    </div>
  );
}
