'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface Activity {
  id: string;
  type: 'win' | 'cashout' | 'crash' | 'milestone';
  playerName: string;
  amount?: number;
  multiplier?: number;
  timestamp: number;
}

const AI_ACTIVITIES = [
  { type: 'cashout' as const, multiplier: 2.5 },
  { type: 'cashout' as const, multiplier: 8.3 },
  { type: 'crash' as const },
  { type: 'cashout' as const, multiplier: 15.2 },
  { type: 'win' as const, multiplier: 5.1 },
  { type: 'cashout' as const, multiplier: 3.7 },
  { type: 'milestone' as const, multiplier: 10 },
  { type: 'cashout' as const, multiplier: 12.5 },
];

const PLAYER_NAMES = [
  'CricketKing', 'BallMaster', 'WicketSlayer', 'StreetCricket', 'MultiplierGod',
  'BoundaryHitter', 'PitchMaster', 'RunChaser', 'BatSwinger', 'TeamLeader',
];

export default function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    // Generate AI activities every 1-2 seconds
    const interval = setInterval(() => {
      const activity = AI_ACTIVITIES[Math.floor(Math.random() * AI_ACTIVITIES.length)];
      const playerName = PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)];
      
      const newActivity: Activity = {
        id: `${Date.now()}-${Math.random()}`,
        type: activity.type,
        playerName,
        multiplier: activity.multiplier,
        timestamp: Date.now(),
      };

      setActivities(prev => [newActivity, ...prev.slice(0, 4)]);
    }, 1000 + Math.random() * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-cyan-500/20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      suppressHydrationWarning
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">📊</span> Live Activity
      </h3>

      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {activities.length === 0 ? (
            <motion.div
              className="text-center text-slate-400 text-sm py-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              Waiting for activity...
            </motion.div>
          ) : (
            activities.map((activity) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`text-xs p-2 rounded-lg border ${
                  activity.type === 'win'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : activity.type === 'cashout'
                    ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
                    : activity.type === 'crash'
                    ? 'bg-red-500/10 border-red-500/30 text-red-300'
                    : 'bg-purple-500/10 border-purple-500/30 text-purple-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold truncate">
                    {activity.type === 'win' && '✨'}
                    {activity.type === 'cashout' && '💰'}
                    {activity.type === 'crash' && '💥'}
                    {activity.type === 'milestone' && '⭐'}
                    {' '}
                    {activity.playerName}
                  </span>
                  {activity.multiplier && (
                    <span className="font-bold text-right flex-shrink-0">
                      {activity.multiplier.toFixed(1)}x
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
