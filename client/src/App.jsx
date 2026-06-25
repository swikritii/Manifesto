import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/UI/Layout';
import MotivationBubbles from './components/Bubbles/MotivationBubbles';

// Temporary placeholder pages
const Auth = React.lazy(() => import('./pages/Auth'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Board = React.lazy(() => import('./pages/Board'));
const Goals = React.lazy(() => import('./pages/Goals'));
const Tasks = React.lazy(() => import('./pages/Tasks'));
const Moods = React.lazy(() => import('./pages/Moods'));
const Letters = React.lazy(() => import('./pages/Letters'));
const Wrapup = React.lazy(() => import('./pages/Wrapup'));

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/auth" />; // Will change when auth is fully integrated
  return children;
};

// Temporarily bypass ProtectedRoute for development view of Layout
const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/auth" element={<Auth />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="board" element={<Board />} />
          <Route path="goals" element={<Goals />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="moods" element={<Moods />} />
          <Route path="letters" element={<Letters />} />
          <Route path="wrapup" element={<Wrapup />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <MotivationBubbles />
        <React.Suspense fallback={<div className="h-screen w-screen flex items-center justify-center text-pink-400">Loading...</div>}>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </React.Suspense>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
