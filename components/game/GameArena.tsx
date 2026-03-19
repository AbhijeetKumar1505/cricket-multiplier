'use client';

import { useGame } from '@/context/GameContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { playSound } from '@/lib/sounds';

export default function GameArena() {
  const { status, multiplier, crashPoint, bets, roundId, userStrategy } = useGame();
  const [showCrashAnimation, setShowCrashAnimation] = useState(false);
  const [lastMilestone, setLastMilestone] = useState(0);
  const [direction, setDirection] = useState(0);
  const [milestonePositions, setMilestonePositions] = useState<any[]>([]);
  const [pathType, setPathType] = useState<'linear' | 'curved' | 'erratic'>('linear');

  useEffect(() => {
    if (status === 'crashed') {
      setShowCrashAnimation(true);
      const timer = setTimeout(() => setShowCrashAnimation(false), 2000);
      return () => clearTimeout(timer);
    }
    if (status === 'running') {
      // AI Learning: Choose path type based on user strategy
      // If user is winning or cashing out late, make it erratic
      const strategyFactor = userStrategy.avgCashOut;
      if (strategyFactor > 5) {
        setPathType('erratic');
      } else if (strategyFactor > 2) {
        setPathType('curved');
      } else {
        setPathType('linear');
      }

      // Pick a random direction (angle in degrees)
      const randomDirection = Math.random() * 360;
      setDirection(randomDirection);
      
      // Generate random coordinates for milestones within the circular arena
      const milestones = [1.5, 2, 5, 10, 20, 50, 100];
      const positions = milestones.map((m) => {
        // Use polar coordinates for uniform distribution in a circle
        const angle = Math.random() * Math.PI * 2;
        // Keep them within the 90px radius (arena is 100px)
        const radius = 30 + Math.random() * 60; 
        
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        return { 
          multiplier: m, 
          x, 
          y,
          // Add a random "float" offset for each round
          floatOffset: Math.random() * Math.PI * 2
        };
      });
      setMilestonePositions(positions);
      setLastMilestone(0);
    }
  }, [status, roundId]);

  const [visualPos, setVisualPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let frameId: number;
    const update = () => {
      if (status === 'running') {
        // Use time for smooth continuous movement
        const time = Date.now() / 1000;
        
        // Speed and intensity increase with multiplier
        const speed = 2 + Math.log10(multiplier) * 5;
        const baseRadius = 70;
        
        // Orbital movement like a roulette ball
        const angle = time * speed;
        
        // Add "casino-like" jitter and randomness
        // We use multiple frequencies to make it feel less predictable
        const jitterX = Math.sin(time * 15) * (5 + multiplier * 0.5) + Math.cos(time * 31) * 5;
        const jitterY = Math.cos(time * 12) * (5 + multiplier * 0.5) + Math.sin(time * 27) * 5;
        
        setVisualPos({
          x: Math.cos(angle) * baseRadius + jitterX,
          y: Math.sin(angle) * baseRadius + jitterY
        });
      } else if (status === 'waiting') {
        // Gentle hover at center when waiting
        const time = Date.now() / 1000;
        setVisualPos({
          x: Math.cos(time) * 5,
          y: Math.sin(time) * 5
        });
      } else if (status === 'crashed') {
        // Stay at last position but maybe vibrate slightly
        const time = Date.now() / 1000;
        setVisualPos(prev => ({
          x: prev.x + (Math.random() - 0.5) * 2,
          y: prev.y + (Math.random() - 0.5) * 2
        }));
      }
      frameId = requestAnimationFrame(update);
    };
    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [status, multiplier]);

  // Play sound on milestone
  useEffect(() => {
    const milestones = [1, 2, 5, 10, 20, 50, 100];
    for (const milestone of milestones) {
      if (multiplier >= milestone && lastMilestone < milestone && status === 'running') {
        playSound('multiplier');
        setLastMilestone(milestone);
        break;
      }
    }
  }, [multiplier, status, lastMilestone]);

  const { x: ballX, y: ballY } = visualPos;

  const showMilestoneAnimation = lastMilestone > 0 && [5, 10, 20, 50, 100].includes(lastMilestone);

  return (
    <div className="bg-gradient-to-br from-blue-900 via-slate-800 to-slate-900 rounded-2xl p-8 relative overflow-hidden min-h-[500px] flex flex-col justify-center items-center border border-cyan-500/20" suppressHydrationWarning>
      {/* Cricket field background */}
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" viewBox="0 0 400 300">
          {/* Main circular arena */}
          <circle cx="200" cy="150" r="100" fill="none" stroke="rgba(34,197,94,0.5)" strokeWidth="4" strokeDasharray="10 5" />
          <circle cx="200" cy="150" r="110" fill="none" stroke="rgba(34,197,94,0.2)" strokeWidth="1" />
          
          {/* Inner details */}
          <ellipse cx="200" cy="150" rx="120" ry="80" fill="none" stroke="rgba(34,197,94,0.3)" strokeWidth="2" />
          <line x1="200" y1="70" x2="200" y2="230" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          <line x1="80" y1="150" x2="320" y2="150" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          <circle cx="200" cy="150" r="20" fill="none" stroke="rgba(34,197,94,0.4)" strokeWidth="2" />
          
          {/* Roulette-like notches */}
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1={200 + Math.cos(i / 12 * Math.PI * 2) * 90}
              y1={150 + Math.sin(i / 12 * Math.PI * 2) * 90}
              x2={200 + Math.cos(i / 12 * Math.PI * 2) * 100}
              y2={150 + Math.sin(i / 12 * Math.PI * 2) * 100}
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
        {/* Arena Center Point / The Stake */}
        <div className="absolute flex items-center justify-center">
          <motion.div 
            className="w-16 h-16 rounded-full bg-gradient-to-t from-slate-900 to-slate-700 border-4 border-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.5)] flex items-center justify-center z-20"
            animate={{
              scale: status === 'crashed' ? [1, 1.5, 1] : 1,
              borderColor: status === 'crashed' ? '#ef4444' : '#06b6d4',
              boxShadow: status === 'crashed' 
                ? '0 0 60px rgba(239,68,68,0.8)' 
                : '0 0 30px rgba(6,182,212,0.5)'
            }}
          >
            <span className="text-2xl">{status === 'crashed' ? '💥' : '🎯'}</span>
          </motion.div>
          {/* Stake base */}
          <div className="absolute top-full w-2 h-12 bg-gradient-to-b from-cyan-500 to-transparent opacity-50" />
        </div>

        {/* Milestone Markers (Nx's) */}
        {status === 'running' && milestonePositions.map((m, i) => (
          <motion.div
            key={`${roundId}-${i}`}
            className="absolute flex flex-col items-center"
            style={{ left: `calc(50% + ${m.x}px)`, top: `calc(50% + ${m.y}px)` }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: multiplier >= m.multiplier ? 1 : 0.4, 
              scale: multiplier >= m.multiplier ? 1.2 : 1,
              y: Math.sin(Date.now() / 1000 + m.floatOffset) * 5 // Subtle floating
            }}
          >
            <div className={`px-2 py-0.5 rounded text-[10px] font-black border transition-colors ${
              multiplier >= m.multiplier 
                ? 'bg-yellow-500 text-black border-yellow-300 shadow-[0_0_10px_rgba(234,179,8,0.5)]' 
                : 'bg-slate-800/80 text-white/40 border-white/10'
            }`}>
              {m.multiplier}x
            </div>
          </motion.div>
        ))}

        {/* Ball animation */}
        <div className="relative w-full h-64 flex items-center justify-center">
          {/* The Boss (Cricket Ball) */}
          <motion.div
            className="absolute w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-red-900 shadow-2xl shadow-red-500/50 flex items-center justify-center text-white font-bold text-xs border-2 border-red-400 z-30"
            animate={{
              x: status === 'crashed' ? 0 : ballX, // Drop to center on crash
              y: status === 'crashed' ? 0 : ballY,
              scale: status === 'running' ? [1, 1.1, 1] : (status === 'crashed' ? 1.5 : 1),
              rotate: (multiplier * 360) + (Date.now() / 10),
              filter: status === 'crashed' ? 'brightness(2) saturate(2)' : 'brightness(1)'
            }}
            transition={{ 
              x: status === 'crashed' ? { type: 'spring', damping: 10, stiffness: 200 } : { type: 'spring', damping: 15, stiffness: 150 },
              y: status === 'crashed' ? { type: 'spring', damping: 10, stiffness: 200 } : { type: 'spring', damping: 15, stiffness: 150 },
              scale: { duration: 0.5, repeat: status === 'running' ? Infinity : 0 },
              rotate: { type: 'linear', duration: 0 }
            }}
          >
            <div className="relative flex flex-col items-center">
              <span className="text-2xl">👹</span>
              <span className="text-[8px] uppercase font-black tracking-tighter">Boss</span>
              {/* Glow effect */}
              <div className="absolute inset-0 bg-red-500/20 blur-md rounded-full animate-pulse" />
            </div>
          </motion.div>

          {/* Trail effect */}
          {status === 'running' && (
            <div className="absolute pointer-events-none opacity-20">
              <svg className="w-[400px] h-[400px] overflow-visible">
                <motion.circle
                  cx={ballX}
                  cy={ballY}
                  r="6"
                  fill="rgba(239,68,68,0.4)"
                  animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                />
              </svg>
            </div>
          )}
        </div>

        {/* Multiplier display */}
        <div className="mt-8 text-center">
          <motion.div
            className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-yellow-300 to-red-500"
            animate={{
              scale: status === 'running' ? [1, 1.02, 1] : 1,
            }}
            transition={{ duration: 0.3, repeat: status === 'running' ? Infinity : 0 }}
          >
            {multiplier.toFixed(2)}x
          </motion.div>
          <p className="text-cyan-300 text-sm font-semibold mt-2">Current Multiplier</p>
        </div>

        {/* Crash point preview */}
        {status === 'crashed' && (
          <motion.div
            className="mt-4 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-slate-400 text-xs mb-1">Crash Point</p>
            <p className="text-3xl font-bold text-red-500">
              {crashPoint.toFixed(2)}x 💥
            </p>
          </motion.div>
        )}

        {/* Status indicator */}
        <motion.div
          className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold"
          animate={{
            color:
              status === 'waiting' ? '#64748b' :
              status === 'running' ? '#10b981' :
              '#ef4444',
          }}
        >
          <div className={`w-2 h-2 rounded-full ${
            status === 'waiting' ? 'bg-slate-400' :
            status === 'running' ? 'bg-emerald-500 animate-pulse' :
            'bg-red-500'
          }`} />
          {status === 'waiting' && 'Ready for next round'}
          {status === 'running' && 'LIVE - Ball in motion!'}
          {status === 'crashed' && 'CRASHED! Round over.'}
        </motion.div>
      </div>

      {/* Milestone celebration animation */}
      <AnimatePresence>
        {showMilestoneAnimation && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-4xl font-black text-yellow-400 drop-shadow-2xl"
              initial={{ scale: 0 }}
              animate={{ scale: 1, y: -50 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              🎉 {lastMilestone}x MILESTONE! 🎉
            </motion.div>
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-2xl"
                initial={{
                  x: 0,
                  y: 0,
                  opacity: 1,
                }}
                animate={{
                  x: Math.cos(i / 12 * Math.PI * 2) * 100,
                  y: Math.sin(i / 12 * Math.PI * 2) * 100 - 50,
                  opacity: 0,
                }}
                transition={{ duration: 1 }}
              >
                ⭐
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crash animation overlay */}
      <AnimatePresence>
        {showCrashAnimation && (
          <motion.div
            className="absolute inset-0 bg-red-500/30 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-white text-6xl font-black"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 100 }}
            >
              💥 CRASHED! 💥
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Player count */}
      <div className="absolute top-4 right-4 bg-slate-700/80 backdrop-blur px-4 py-2 rounded-lg text-sm font-semibold text-cyan-300 border border-cyan-500/30">
        👥 {bets.length} players in game
      </div>
    </div>
  );
}
