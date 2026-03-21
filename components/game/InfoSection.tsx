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
      <h2 className="text-2xl font-bold text-white mb-4">How to Play Cricket Casino</h2>
      
      <div className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400">
            1
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Place Your Bet</h3>
            <p className="text-slate-400 text-sm">
              Enter your bet amount before each ball. You can stack multiple bets before bowling.
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-400">
            2
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Bowl the Ball</h3>
            <p className="text-slate-400 text-sm">
              Click BOWL BALL to start the action. Each over consists of 6 balls.
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center font-bold text-yellow-400">
            3
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Score Runs or Wicket</h3>
            <p className="text-slate-400 text-sm">
              Runs (1, 2, 4, 6) increase your accumulated multiplier. A WICKET crashes your current bet!
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center font-bold text-orange-400">
            4
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">Cash Out Anytime</h3>
            <p className="text-slate-400 text-sm">
              Cash out between balls to secure your accumulated winnings. If you hit a wicket, you lose everything for that over!
            </p>
          </div>
        </div>
      </div>

      {/* Features highlight */}
      <div className="mt-6 pt-6 border-t border-slate-700">
        <p className="text-slate-400 text-sm mb-3 font-semibold">Cricket Mechanics:</p>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">🏏 6 Balls Per Over</p>
            <p className="text-slate-500 text-xs">Strategy over 6 chances</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">💥 Wicket = Crash</p>
            <p className="text-slate-500 text-xs">High risk, high reward</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">📈 Run Multipliers</p>
            <p className="text-slate-500 text-xs">1x to 6x per ball</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-white">💰 Stackable Bets</p>
            <p className="text-slate-500 text-xs">Bet more as you go</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-6 text-center">
        Play money only • Provably fair outcomes • Instant payouts
      </p>
    </motion.div>
  );
}
