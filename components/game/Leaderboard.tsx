'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LeaderboardEntry {
  id: string;
  username: string;
  bestMultiplier: number;
  totalWinnings: number;
  wins: number;
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch('/api/leaderboard?limit=5');
        const data = await res.json();
        setEntries(data.leaderboard || []);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-yellow-500/20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      suppressHydrationWarning
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">🏆</span> Top Players
      </h3>

      <AnimatePresence mode="popLayout">
        {loading ? (
          <div className="text-center text-slate-400 py-4">Loading...</div>
        ) : entries.length === 0 ? (
          <div className="text-center text-slate-400 text-sm py-4">
            No players yet. Start playing!
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  index === 0
                    ? 'bg-yellow-500/10 border-yellow-500/30'
                    : index === 1
                    ? 'bg-slate-400/10 border-slate-400/30'
                    : 'bg-orange-500/10 border-orange-500/30'
                }`}
              >
                <div className="text-2xl font-black min-w-8 text-center">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm truncate">
                    {entry.username}
                  </p>
                  <p className="text-xs text-slate-400">
                    Best: {entry.bestMultiplier.toFixed(1)}x • Wins: {entry.wins}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-yellow-400 font-bold text-sm">
                    {entry.totalWinnings.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">coins</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
