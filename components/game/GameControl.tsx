'use client';

import { useGame } from '@/context/GameContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function GameControl() {
  const { status, multiplier, currentBet, userBetStatus, cashOut, startGame, bets } = useGame();
  const [showWinAnimation, setShowWinAnimation] = useState(false);

  useEffect(() => {
    if (userBetStatus === 'cashed_out') {
      setShowWinAnimation(true);
      const timer = setTimeout(() => setShowWinAnimation(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [userBetStatus]);

  const potentialWinnings = Math.floor(currentBet * multiplier);

  return (
    <motion.div
      className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 border border-cyan-500/20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      suppressHydrationWarning
    >
      <div className="flex items-center justify-between">
        {/* Potential winnings or Start Game */}
        {status === 'waiting' ? (
          <div className="flex-1">
            <p className="text-slate-400 text-sm font-semibold mb-1">Game Ready</p>
            <div className="text-2xl font-bold text-white">
              {bets.length > 0 ? `${bets.length} Bets Placed` : 'Waiting for bets...'}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Click Start to begin the round
            </p>
          </div>
        ) : (
          <motion.div
            className="flex-1"
            animate={userBetStatus === 'pending' ? { scale: [1, 1.02, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <p className="text-slate-400 text-sm font-semibold mb-1">Potential Payout</p>
            <motion.div
              className="text-4xl font-black text-cyan-400"
              key={potentialWinnings}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.2 }}
            >
              {potentialWinnings.toLocaleString()} 💎
            </motion.div>
            <p className="text-xs text-slate-500 mt-1">
              {currentBet} × {multiplier.toFixed(2)}
            </p>
          </motion.div>
        )}

        {/* Action button */}
        <div className="flex gap-4">
          {status === 'waiting' && (
            <motion.button
              onClick={startGame}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-6 rounded-xl font-bold text-lg transition-all shadow-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white shadow-cyan-500/50"
            >
              <div className="text-2xl mb-1">🚀</div>
              <div>START GAME</div>
            </motion.button>
          )}

          <motion.button
            onClick={cashOut}
            disabled={status !== 'running' || userBetStatus !== 'pending'}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-8 py-6 rounded-xl font-bold text-lg transition-all shadow-2xl flex-shrink-0 ${
              status === 'running' && userBetStatus === 'pending'
                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-emerald-500/50 animate-pulse'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-50'
            }`}
          >
            <div className="text-2xl mb-1">💰</div>
            <div>CASH OUT</div>
          </motion.button>
        </div>
      </div>

      {/* Risk indicator */}
      {status === 'running' && userBetStatus === 'pending' && (
        <motion.div
          className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm font-semibold flex items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <span className="text-xl animate-bounce">⚠️</span>
          Bet at risk! Cash out now to secure winnings!
        </motion.div>
      )}

      {/* Win animation */}
      <AnimatePresence>
        {showWinAnimation && (
          <div className="fixed inset-0 pointer-events-none z-[100]">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute left-1/2 top-1/2 text-4xl"
                initial={{
                  x: '-50%',
                  y: '-50%',
                  opacity: 1,
                  scale: 1,
                }}
                animate={{
                  x: Math.cos(i / 8 * Math.PI * 2) * 200 - 20, // -20 to center the emoji roughly
                  y: Math.sin(i / 8 * Math.PI * 2) * 200 - 20,
                  opacity: 0,
                  scale: 2,
                }}
                transition={{ duration: 1.5 }}
              >
                💰
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
