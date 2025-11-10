import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { toastAlert } from './alert-toast';

interface WelcomeProps {
  disabled: boolean;
  isConnecting: boolean;
  onStartCall: () => void;
  onLoginSuccess: () => void;
  isLoggedIn: boolean;
}

export const Welcome = ({
  disabled,
  isConnecting,
  onStartCall,
  onLoginSuccess,
  isLoggedIn,
}: WelcomeProps) => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toastAlert({ title: error.message || 'Invalid credentials' });
    } else {
      onLoginSuccess();
      setIsLoginOpen(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'fixed inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 text-white',
        disabled ? 'pointer-events-none' : ''
      )}
    >
      {/* Background Glow */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="absolute -z-10 h-[60vh] w-[60vh] rounded-full bg-teal-500/30 blur-3xl"
      />

      {/* Title */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="text-center"
      >
        <h1 className="mb-3 text-5xl font-semibold tracking-tight bg-gradient-to-r from-teal-400 to-emerald-500 bg-clip-text text-transparent">
          Welcome to Voice Assistant
        </h1>
        <p className="text-gray-400 text-lg">
          Start your voice session and chat naturally with your AI companion.
        </p>
      </motion.div>

      {/* Main Button */}
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="group relative mt-10"
      >
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 opacity-30 blur-md transition-opacity duration-500 group-hover:opacity-60" />
        <Button
          variant="default"
          size="lg"
          onClick={isLoggedIn ? onStartCall : () => setIsLoginOpen(true)}
          disabled={isConnecting}
          className="relative z-10 flex h-14 w-60 items-center justify-center overflow-hidden rounded-2xl border-0 bg-gradient-to-r from-teal-500 to-emerald-600 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.03] hover:shadow-xl"
        >
          {isConnecting ? (
            <>
              <svg
                className="mr-3 h-5 w-5 animate-spin text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Connecting...
            </>
          ) : isLoggedIn ? (
            'Start Conversation'
          ) : (
            'Login'
          )}
          <motion.div
            initial={{ x: '-150%' }}
            whileHover={{ x: '150%' }}
            transition={{ duration: 1.2, repeat: Infinity, repeatType: 'loop' }}
            className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
        </Button>
      </motion.div>

      {/* Teal Login Modal */}
      {isLoginOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setIsLoginOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-11/12 max-w-[360px] overflow-hidden rounded-2xl border border-teal-500/20 bg-gradient-to-br from-slate-900/90 via-teal-900/10 to-slate-900/80 p-6 shadow-2xl backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative mb-5 text-center">
              <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-teal-500/20">
                <svg
                  className="h-6 w-6 text-teal-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h2 className="mb-1 text-2xl font-bold text-white">Welcome Back</h2>
              <p className="text-xs text-gray-400">Log in to start your voice session</p>
            </div>

            {/* Email input */}
<div className="relative mb-4">
  <label className="mb-1.5 block text-xs font-medium text-gray-300">
    Email Address
  </label>
  <div className="relative">
    <input
      type="email"
      placeholder="you@example.com"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
      className="w-full rounded-lg border border-teal-500/30 bg-slate-800/50 px-3 py-2.5 pl-9 text-sm text-white placeholder-gray-500 transition-all focus:border-teal-500/60 focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
    />
    <svg
      className="absolute top-2.5 left-3 h-4 w-4 text-teal-400"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
      />
    </svg>
  </div>
</div>

{/* Password input */}
<div className="relative mb-5">
  <label className="mb-1.5 block text-xs font-medium text-gray-300">Password</label>
  <div className="relative">
    <input
      type="password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
      placeholder="••••••••"
      className="w-full rounded-lg border border-teal-500/30 bg-slate-800/50 px-3 py-2.5 pl-9 text-sm text-white placeholder-gray-500 transition-all focus:border-teal-500/60 focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
    />
    <svg
      className="absolute top-2.5 left-3 h-4 w-4 text-teal-400"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  </div>
</div>


            {/* Login Button */}
            <button
              onClick={handleLogin}
              className="mb-3 w-full rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/30 transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
            >
              Login
            </button>

            {/* Close Button */}
            <button
              onClick={() => setIsLoginOpen(false)}
              className="absolute top-3 right-3 text-gray-400 transition-colors hover:text-white"
            >
              ✕
            </button>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Welcome;
