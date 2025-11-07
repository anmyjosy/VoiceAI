import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WelcomeProps {
  disabled: boolean;
  isConnecting: boolean;
  onStartCall: () => void;
}

export const Welcome = ({ disabled, isConnecting, onStartCall }: WelcomeProps) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'fixed inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 text-white',
        disabled ? 'pointer-events-none' : ''
      )}
    >
      {/* Soft glowing background gradient */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="absolute -z-10 h-[60vh] w-[60vh] rounded-full bg-teal-500/30 blur-3xl"
      />

      {/* Title section */}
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

      {/* Fancy button container */}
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
          onClick={onStartCall}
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
          ) : (
            'Start Conversation'
          )}

          {/* glossy light swipe */}
          <motion.div
            initial={{ x: '-150%' }}
            whileHover={{ x: '150%' }}
            transition={{ duration: 1.2, repeat: Infinity, repeatType: 'loop' }}
            className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default Welcome;
