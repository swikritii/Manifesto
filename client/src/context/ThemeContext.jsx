import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isNightMode, setIsNightMode] = useState(() => {
    const saved = localStorage.getItem('nightMode');
    return saved ? JSON.parse(saved) : false;
  });

  const [bubbles, setBubbles] = useState([]);

  useEffect(() => {
    localStorage.setItem('nightMode', JSON.stringify(isNightMode));
    if (isNightMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isNightMode]);

  const toggleNightMode = () => setIsNightMode(prev => !prev);

  const addBubble = (message) => {
    const id = Date.now();
    setBubbles(prev => [...prev, { id, message }]);
    
    // Auto-remove bubble after 6 seconds
    setTimeout(() => {
      setBubbles(prev => prev.filter(b => b.id !== id));
    }, 6000);
  };

  const removeBubble = (id) => {
    setBubbles(prev => prev.filter(b => b.id !== id));
  };

  return (
    <ThemeContext.Provider value={{ isNightMode, toggleNightMode, bubbles, addBubble, removeBubble }}>
      {children}
    </ThemeContext.Provider>
  );
};
