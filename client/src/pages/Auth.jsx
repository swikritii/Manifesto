import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

const FloatingStar = ({ size, delay, top, left, duration }) => (
  <motion.div
    initial={{ y: 0, opacity: 0 }}
    animate={{ 
      y: [0, -20, 0], 
      opacity: [0.5, 1, 0.5],
      rotate: [0, 10, -10, 0]
    }}
    transition={{ 
      duration: duration || 4, 
      repeat: Infinity, 
      delay: delay,
      ease: "easeInOut"
    }}
    className="absolute text-pink-200"
    style={{ top, left }}
  >
    <Sparkles size={size} fill="currentColor" />
  </motion.div>
);

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const { addBubble } = useContext(ThemeContext);
  const { login, register: registerUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(isLogin ? loginSchema : registerSchema),
  });

  const onSubmit = async (data) => {
    try {
      if (isLogin) {
        // await login(data.email, data.password);
        addBubble('Welcome back to your goals! ✦');
      } else {
        // await registerUser(data.name, data.email, data.password);
        addBubble('Welcome to Manifesto! Let\'s draft your future. ✦');
      }
      navigate('/');
    } catch (error) {
      addBubble('Something went wrong. Please try again.');
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    reset();
  };

  return (
    <div className="flex h-screen bg-cream overflow-hidden">
      {/* Left Side - Dreamy Illustration */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-pink-50 via-lavender-50 to-pink-100 relative items-center justify-center p-12">
        <FloatingStar size={24} delay={0} top="20%" left="20%" />
        <FloatingStar size={16} delay={1.5} top="30%" left="70%" duration={5} />
        <FloatingStar size={32} delay={0.5} top="70%" left="25%" duration={6} />
        <FloatingStar size={20} delay={2} top="65%" left="75%" duration={4.5} />
        <FloatingStar size={12} delay={3} top="45%" left="50%" duration={3} />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center z-10"
        >
          <div className="w-24 h-24 rounded-full bg-white/50 backdrop-blur-md shadow-xl flex items-center justify-center mx-auto mb-8 border border-pink-200">
            <Sparkles className="text-pink-400" size={40} />
          </div>
          <h1 className="text-6xl font-bold text-pink-600 mb-4 tracking-tight drop-shadow-sm">Manifesto</h1>
          <p className="text-xl text-lavender-600 font-medium">draft your future. pin your dreams. live your goals.</p>
        </motion.div>
        
        {/* Soft abstract shapes */}
        <div className="absolute top-1/4 -left-12 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-1/3 right-12 w-72 h-72 bg-lavender-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/3 w-80 h-80 bg-pink-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 relative bg-white">
        <div className="w-full max-w-md">
          <motion.div
            key={isLogin ? 'login' : 'register'}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-10 text-center lg:text-left">
              <h2 className="text-3xl font-bold text-text-heading mb-2">
                {isLogin ? 'Welcome back ✦' : 'Start your journey ✦'}
              </h2>
              <p className="text-text-muted">
                {isLogin ? 'Enter your details to access your vision board.' : 'Create an account to start manifesting your goals.'}
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <AnimatePresence mode="popLayout">
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, scale: 0.95 }}
                    animate={{ opacity: 1, height: 'auto', scale: 1 }}
                    exit={{ opacity: 0, height: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-1"
                  >
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User size={18} className="text-pink-400" />
                      </div>
                      <input
                        {...register('name')}
                        type="text"
                        placeholder="Your name"
                        className="w-full pl-11 pr-4 py-3 bg-pink-50/50 border border-pink-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all placeholder:text-text-muted/60 text-text-heading"
                      />
                    </div>
                    {errors.name && <p className="text-pink-600 text-sm pl-4">{errors.name.message}</p>}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail size={18} className="text-pink-400" />
                  </div>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="Email address"
                    className="w-full pl-11 pr-4 py-3 bg-pink-50/50 border border-pink-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all placeholder:text-text-muted/60 text-text-heading"
                  />
                </div>
                {errors.email && <p className="text-pink-600 text-sm pl-4">{errors.email.message}</p>}
              </div>

              <div className="space-y-1">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={18} className="text-pink-400" />
                  </div>
                  <input
                    {...register('password')}
                    type="password"
                    placeholder="Password"
                    className="w-full pl-11 pr-4 py-3 bg-pink-50/50 border border-pink-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all placeholder:text-text-muted/60 text-text-heading"
                  />
                </div>
                {errors.password && <p className="text-pink-600 text-sm pl-4">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                className="w-full bg-lavender-400 hover:bg-lavender-600 text-white font-semibold py-3.5 px-4 rounded-2xl transition-colors shadow-lg shadow-lavender-200 hover:shadow-lavender-400/50 flex items-center justify-center gap-2 group mt-4"
              >
                {isLogin ? 'Sign In' : 'Create Account'}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="mt-8 text-center">
              <button 
                onClick={toggleMode}
                className="text-text-muted hover:text-pink-600 font-medium transition-colors"
              >
                {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
