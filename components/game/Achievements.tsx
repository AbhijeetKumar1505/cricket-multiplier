'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  timestamp: number;
}

const ACHIEVEMENTS = {
  firstWin: {
    id: 'first_win',
    title: 'First Win!',
    description: 'Won your first game',
    icon: '🎉',
  },
  fiveInARow: {
    id: 'five_streak',
    title: 'On Fire!',
    description: '5 wins in a row',
    icon: '🔥',
  },
  tenInARow: {
    id: 'ten_streak',
    title: 'Unstoppable!',
    description: '10 wins in a row',
    icon: '⚡',
  },
  hundredxMultiplier: {
    id: 'hundred_x',
    title: 'Century!',
    description: 'Hit 100x multiplier',
    icon: '💯',
  },
  cashOutUnderTwo: {
    id: 'close_call',
    title: 'Close Call',
    description: 'Cashed out just before crash',
    icon: '😅',
  },
  riskTaker: {
    id: 'risk_taker',
    title: 'Risk Taker',
    description: 'Cashed out at 50x+ multiplier',
    icon: '🎲',
  },
};

export default function Achievements() {
  const [notifications, setNotifications] = useState<Achievement[]>([]);

  const showAchievement = (achievementId: keyof typeof ACHIEVEMENTS) => {
    const achievement = ACHIEVEMENTS[achievementId];
    const notification = {
      ...achievement,
      timestamp: Date.now(),
    };
    
    setNotifications(prev => [...prev, notification]);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.timestamp !== notification.timestamp));
    }, 5000);
  };

  // Expose globally for other components
  useEffect(() => {
    (window as any).showAchievement = showAchievement;
    return () => {
      delete (window as any).showAchievement;
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 pointer-events-none z-50">
      <AnimatePresence mode="popLayout">
        {notifications.map((notification) => (
          <motion.div
            key={notification.timestamp}
            initial={{ opacity: 0, y: 20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            className="mb-3 pointer-events-auto"
          >
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg shadow-2xl shadow-purple-500/50 overflow-hidden border border-purple-400/50">
              <div className="flex items-center gap-4 p-4">
                <div className="text-4xl flex-shrink-0">{notification.icon}</div>
                <div>
                  <h4 className="text-white font-bold text-sm">{notification.title}</h4>
                  <p className="text-purple-100 text-xs">{notification.description}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
