'use client';

import { useGame } from '@/context/GameContext';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

interface PlayerStats {
  wins: number;
  losses: number;
  totalWinnings: number;
  bestMultiplier: number;
  streak: number;
}

export default function StatsPanel() {
  const { userId } = useGame();
  const [stats, setStats] = useState<PlayerStats>({
    wins: 0,
    losses: 0,
    totalWinnings: 0,
    bestMultiplier: 1.0,
    streak: 0,
  });

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem(`stats_${userId}`);
    if (saved) {
      try {
        setStats(JSON.parse(saved));
      } catch (e) {
        // Use defaults
      }
    }
  }, [userId]);

  useEffect(() => {
    // Save stats to localStorage
    localStorage.setItem(`stats_${userId}`, JSON.stringify(stats));
  }, [stats, userId]);

  return (
    <motion.div
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-purple-500/20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      suppressHydrationWarning
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">📊</span> Your Stats
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {/* Wins */}
        <motion.div
          className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3"
          whileHover={{ scale: 1.05 }}
        >
          <p className="text-xs text-emerald-400 font-semibold">Wins</p>
          <p className="text-2xl font-bold text-emerald-300">{stats.wins}</p>
        </motion.div>

        {/* Losses */}
        <motion.div
          className="bg-red-500/10 border border-red-500/30 rounded-lg p-3"
          whileHover={{ scale: 1.05 }}
        >
          <p className="text-xs text-red-400 font-semibold">Losses</p>
          <p className="text-2xl font-bold text-red-300">{stats.losses}</p>
        </motion.div>

        {/* Win Rate */}
        <motion.div
          className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3"
          whileHover={{ scale: 1.05 }}
        >
          <p className="text-xs text-blue-400 font-semibold">Win Rate</p>
          <p className="text-2xl font-bold text-blue-300">
            {stats.wins + stats.losses === 0
              ? '-'
              : ((stats.wins / (stats.wins + stats.losses)) * 100).toFixed(0)}%
          </p>
        </motion.div>

        {/* Best Multiplier */}
        <motion.div
          className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3"
          whileHover={{ scale: 1.05 }}
        >
          <p className="text-xs text-purple-400 font-semibold">Best x</p>
          <p className="text-2xl font-bold text-purple-300">{stats.bestMultiplier.toFixed(1)}x</p>
        </motion.div>

        {/* Streak */}
        <motion.div
          className={`border rounded-lg p-3 col-span-2 ${
            stats.streak > 0
              ? 'bg-yellow-500/10 border-yellow-500/30'
              : 'bg-slate-700/20 border-slate-600/30'
          }`}
          whileHover={{ scale: 1.02 }}
        >
          <p className="text-xs font-semibold mb-1">
            {stats.streak > 0 ? '🔥 Win Streak' : 'Current Streak'}
          </p>
          <p className={`text-3xl font-black ${stats.streak > 0 ? 'text-yellow-300' : 'text-slate-400'}`}>
            {stats.streak > 0 ? `${stats.streak} 🔥` : 'Broken'}
          </p>
        </motion.div>

        {/* Total Winnings */}
        <motion.div
          className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 col-span-2"
          whileHover={{ scale: 1.02 }}
        >
          <p className="text-xs text-green-400 font-semibold mb-1">Total Winnings</p>
          <p className="text-2xl font-bold text-green-300">
            +{Math.max(0, stats.totalWinnings).toLocaleString()} 💎
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
