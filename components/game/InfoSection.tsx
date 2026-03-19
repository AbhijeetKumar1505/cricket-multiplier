'use client';

import { motion } from 'framer-motion';

export default function InfoSection() {
  return (
    <motion.div
      className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 border border-slate-700/50 mt-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-white mb-4">How to Play</h2>
      
      <div className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center font-bold text-orange-400">
            1
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Place Your Bet</h3>
            <p className="text-slate-400 text-sm">
              Enter your bet amount during the waiting phase. You can cash out anytime during the round.
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center font-bold text-cyan-400">
            2
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Watch the Ball Climb</h3>
            <p className="text-slate-400 text-sm">
              The cricket ball multiplier starts at 1.0x and climbs higher. The higher it goes, the more you win!
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center font-bold text-yellow-400">
            3
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Cash Out Before Crash</h3>
            <p className="text-slate-400 text-sm">
              Click the CASH OUT button to lock in your winnings before the wickets crash. If you crash, you lose your bet!
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400">
            4
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Repeat & Compete</h3>
            <p className="text-slate-400 text-sm">
              Climb the leaderboard, build winning streaks, and unlock achievements. Compete with other players in real-time!
            </p>
          </div>
        </div>
      </div>

      {/* Features highlight */}
      <div className="mt-6 pt-6 border-t border-slate-700">
        <p className="text-slate-400 text-sm mb-3 font-semibold">Key Features:</p>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">⚡ Real-Time Gameplay</p>
            <p className="text-slate-500 text-xs">5-15 second rounds</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">🎯 Multiplayer</p>
            <p className="text-slate-500 text-xs">Play with others live</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">📊 Streaks & Stats</p>
            <p className="text-slate-500 text-xs">Track your progress</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">🏆 Leaderboard</p>
            <p className="text-slate-500 text-xs">Compete globally</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-6 text-center">
        Play money only • Provably fair crashes • Instant payouts
      </p>
    </motion.div>
  );
}
