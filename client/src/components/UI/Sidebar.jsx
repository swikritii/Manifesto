import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Image, 
  Target, 
  CheckSquare, 
  Smile, 
  Mail, 
  CalendarDays,
  Moon,
  Sun,
  Flame
} from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Vision Board', path: '/board', icon: Image },
  { name: 'My Goals', path: '/goals', icon: Target },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Mood Journal', path: '/moods', icon: Smile },
  { name: 'Dear Future Me', path: '/letters', icon: Mail },
  { name: 'Monthly Wrap', path: '/wrapup', icon: CalendarDays },
];

const Sidebar = () => {
  const { isNightMode, toggleNightMode } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);
  // Mock streak for now, fallback to user.streak_count
  const streakCount = user?.streak_count || 1; 

  return (
    <aside className="w-64 h-screen border-r border-pink-100 dark:border-border/10 bg-white/50 dark:bg-night-bg/50 backdrop-blur-sm flex flex-col transition-colors duration-500">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-pink-400 flex items-center justify-center text-white font-bold shadow-sm shadow-pink-200">
          M
        </div>
        <h1 className="text-2xl font-bold text-pink-600 dark:text-pink-400 tracking-tight">Manifesto</h1>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 font-medium",
                  isActive 
                    ? "bg-pink-50 dark:bg-pink-600/20 text-pink-600 dark:text-pink-400" 
                    : "text-text-body dark:text-text-muted hover:bg-cream dark:hover:bg-white/5 hover:text-pink-400"
                )
              }
            >
              <Icon size={20} strokeWidth={2.5} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-lavender-50 dark:bg-lavender-600/20 rounded-2xl p-4 flex flex-col items-center border border-lavender-100 dark:border-lavender-600/30 mb-4">
          <div className="flex items-center gap-2 text-lavender-600 dark:text-lavender-400 font-bold mb-2">
            <Flame size={20} className="text-orange-400" fill="currentColor" />
            <span>{streakCount} Day Streak</span>
          </div>
          
          {user && (
            <div className="w-full bg-white dark:bg-night-bg/50 rounded-xl p-2 border border-pink-100 dark:border-pink-900/30 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-lavender-400 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                Lvl {user.level || 1}
              </div>
              <div className="flex-1">
                <div className="w-full h-1.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-400" style={{ width: `${(user.xp || 0) % 100}%` }}></div>
                </div>
                <p className="text-[10px] text-text-muted mt-1 text-center font-medium">{(user.xp || 0) % 100} / 100 XP</p>
              </div>
            </div>
          )}
        </div>

        <button 
          onClick={toggleNightMode}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-text-body dark:text-lavender-50 bg-cream dark:bg-white/10 hover:bg-pink-50 dark:hover:bg-white/20 transition-colors"
        >
          {isNightMode ? <Sun size={18} /> : <Moon size={18} />}
          <span className="font-medium">{isNightMode ? 'Light Mode' : 'Night Mode'}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
