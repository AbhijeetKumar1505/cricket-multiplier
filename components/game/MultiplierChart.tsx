'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface HistoryItem {
  roundId: string;
  multiplier: number;
  timestamp: number;
}

export default function MultiplierChart() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Simulate multiplier history
  useEffect(() => {
    const generateHistory = () => {
      const items: HistoryItem[] = [];
      for (let i = 0; i < 20; i++) {
        const rand = Math.random();
        let multiplier: number;
        
        if (rand < 0.05) {
          multiplier = 1 + Math.random() * 0.1;
        } else if (rand < 0.3) {
          multiplier = 1.1 + Math.random() * 1.9;
        } else if (rand < 0.65) {
          multiplier = 3 + Math.random() * 7;
        } else if (rand < 0.9) {
          multiplier = 10 + Math.random() * 30;
        } else {
          multiplier = 40 + Math.random() * 60;
        }

        items.push({
          roundId: `history_${i}`,
          multiplier: parseFloat(multiplier.toFixed(2)),
          timestamp: Date.now() - (20 - i) * 30000,
        });
      }
      setHistory(items);
    };

    generateHistory();
    const interval = setInterval(() => {
      setHistory(prev => {
        const rand = Math.random();
        let multiplier: number;
        
        if (rand < 0.05) {
          multiplier = 1 + Math.random() * 0.1;
        } else if (rand < 0.3) {
          multiplier = 1.1 + Math.random() * 1.9;
        } else if (rand < 0.65) {
          multiplier = 3 + Math.random() * 7;
        } else if (rand < 0.9) {
          multiplier = 10 + Math.random() * 30;
        } else {
          multiplier = 40 + Math.random() * 60;
        }

        const newItem = {
          roundId: `history_${Date.now()}`,
          multiplier: parseFloat(multiplier.toFixed(2)),
          timestamp: Date.now(),
        };

        return [...prev.slice(1), newItem];
      });
    }, 30000); // Add new history every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const maxMultiplier = history.length > 0 ? Math.max(...history.map(h => h.multiplier), 10) : 10;

  return (
    <motion.div
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-green-500/20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      suppressHydrationWarning
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">📈</span> Recent Crashes
      </h3>

      <div className="relative h-32 bg-slate-900/50 rounded-lg p-3 overflow-hidden">
        {/* Grid lines */}
        <svg className="absolute inset-0 opacity-20 w-full h-full">
          {[...Array(5)].map((_, i) => (
            <line
              key={`h-${i}`}
              x1="0"
              y1={`${(i + 1) * 20}%`}
              x2="100%"
              y2={`${(i + 1) * 20}%`}
              stroke="rgba(100, 200, 150, 0.3)"
              strokeWidth="0.5"
            />
          ))}
        </svg>

        {/* Chart bars */}
        <div className="flex items-end justify-between gap-1 h-full relative z-10">
          {history.map((item) => {
            const height = (item.multiplier / maxMultiplier) * 100;
            const isHigh = item.multiplier >= 20;

            return (
              <motion.div
                key={item.roundId}
                className={`flex-1 rounded-t-sm transition-all ${
                  isHigh
                    ? 'bg-gradient-to-t from-yellow-500 to-orange-500'
                    : 'bg-gradient-to-t from-cyan-500 to-blue-500'
                }`}
                style={{
                  height: '0%',
                }}
                animate={{
                  height: `${height}%`,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 100,
                }}
                title={`${item.multiplier.toFixed(1)}x`}
              />
            );
          })}
        </div>

        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-0 w-8 text-xs text-slate-500 flex flex-col justify-between pointer-events-none">
          <span>{maxMultiplier.toFixed(0)}x</span>
          <span>{(maxMultiplier / 2).toFixed(0)}x</span>
          <span>0x</span>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div className="text-center">
          <p className="text-slate-400">Average</p>
          <p className="text-green-400 font-bold">
            {history.length > 0 ? (history.reduce((a, b) => a + b.multiplier, 0) / history.length).toFixed(1) : '0.0'}x
          </p>
        </div>
        <div className="text-center">
          <p className="text-slate-400">Highest</p>
          <p className="text-yellow-400 font-bold">
            {history.length > 0 ? Math.max(...history.map(h => h.multiplier)).toFixed(1) : '0.0'}x
          </p>
        </div>
        <div className="text-center">
          <p className="text-slate-400">Lowest</p>
          <p className="text-blue-400 font-bold">
            {history.length > 0 ? Math.min(...history.map(h => h.multiplier)).toFixed(1) : '0.0'}x
          </p>
        </div>
      </div>
    </motion.div>
  );
}
