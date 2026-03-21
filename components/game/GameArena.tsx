'use client';

import { useGame } from '@/context/GameContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { playSound } from '@/lib/sounds';

export default function GameArena() {
  const { status, lastBallResult, ballsRemaining, overHistory, bowlerType } = useGame();
  const [ballPos, setBallPos] = useState({ x: 0, y: 150 }); // Start at bowler end
  const [hitDirection, setHitDirection] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (status === 'bowling') {
      // Move ball from bowler to batsman
      setBallPos({ x: 0, y: 150 });
      setTimeout(() => setBallPos({ x: 0, y: -100 }), 1000);
    } else if (status === 'hitting') {
      // Batsman hits the ball in a random direction
      const angle = Math.random() * Math.PI * 2;
      const distance = 200;
      setHitDirection({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance
      });
    } else if (status === 'waiting' || status === 'over_ended' || status === 'wicket') {
      setBallPos({ x: 0, y: 150 });
      setHitDirection({ x: 0, y: 0 });
    }
  }, [status]);

  const getBallDuration = () => {
    if (bowlerType === 'Fast') return 0.6;
    if (bowlerType === 'Swing') return 0.8;
    return 1.1; // Spin is slower
  };

  const getResultColor = (res: number | 'W') => {
    if (res === 'W') return 'text-red-500';
    if (res === 6) return 'text-yellow-400';
    if (res === 4) return 'text-orange-400';
    if (res === 0) return 'text-slate-400';
    return 'text-white';
  };

  return (
    <div className={`bg-gradient-to-br from-green-800 via-emerald-900 to-green-950 rounded-2xl p-8 relative overflow-hidden min-h-[500px] flex flex-col justify-center items-center border border-white/10 shadow-2xl transition-all duration-500 ${
      status === 'result' && lastBallResult === 6 ? 'ring-4 ring-yellow-400/50 shadow-[0_0_50px_rgba(250,204,21,0.3)]' :
      status === 'result' && lastBallResult === 4 ? 'ring-4 ring-orange-400/50 shadow-[0_0_50px_rgba(251,146,60,0.3)]' :
      status === 'wicket' ? 'ring-4 ring-red-500/50 grayscale-[0.5]' : ''
    }`} suppressHydrationWarning>
      {/* Crowd Flash for Boundaries */}
      <AnimatePresence>
        {status === 'result' && (lastBallResult === 4 || lastBallResult === 6) && (
          <motion.div 
            className="absolute inset-0 bg-white/10 z-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.2, repeat: 3 }}
          />
        )}
      </AnimatePresence>

      {/* Cricket Pitch */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
        <div className="w-32 h-[400px] bg-yellow-100/20 border-x-2 border-white/20 relative">
          {/* Crease lines */}
          <div className="absolute top-10 left-0 right-0 h-0.5 bg-white/40" />
          <div className="absolute bottom-10 left-0 right-0 h-0.5 bg-white/40" />
          
          {/* Stumps (Top - Batsman end) */}
          <div className="absolute top-8 left-1/2 -translate-x-1/2 flex gap-1">
            <motion.div 
              className="w-1 h-4 bg-orange-200/60" 
              animate={status === 'wicket' ? { rotate: 45, x: -10, y: -10, opacity: 0 } : { rotate: 0, x: 0, y: 0, opacity: 1 }}
            />
            <motion.div 
              className="w-1 h-4 bg-orange-200/60" 
              animate={status === 'wicket' ? { rotate: -45, x: 10, y: -10, opacity: 0 } : { rotate: 0, x: 0, y: 0, opacity: 1 }}
            />
            <motion.div 
              className="w-1 h-4 bg-orange-200/60" 
              animate={status === 'wicket' ? { rotate: 90, y: -15, opacity: 0 } : { rotate: 0, y: 0, opacity: 1 }}
            />
          </div>

          {/* Stumps (Bottom - Bowler end) */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1">
            <div className="w-1 h-4 bg-orange-200/60" />
            <div className="w-1 h-4 bg-orange-200/60" />
            <div className="w-1 h-4 bg-orange-200/60" />
          </div>
        </div>
      </div>

      {/* Arena Content */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
        
        {/* Batsman (Top) */}
        <div className="absolute top-10 flex flex-col items-center">
          <motion.div 
            className="text-5xl"
            animate={
              status === 'hitting' ? { rotate: [0, -60, 60, 0], x: [0, -5, 5, 0] } : 
              status === 'wicket' ? { opacity: 0.5, y: 10, rotate: -10 } : {}
            }
            transition={{ duration: 0.4 }}
          >
            🏏
          </motion.div>
          <div className="text-[10px] font-bold text-white/50 uppercase tracking-widest mt-1">
            {status === 'wicket' ? 'OUT!' : 'Batsman'}
          </div>
        </div>

        {/* Bowler (Bottom) */}
        <div className="absolute bottom-10 flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Bowler</span>
            <span className="px-1.5 py-0.5 bg-white/10 rounded text-[8px] text-white/70 font-mono">{bowlerType}</span>
          </div>
          <motion.div 
            className="text-4xl"
            animate={
              status === 'bowling' ? { y: [-15, 0], x: [0, 2, -2, 0] } : 
              status === 'result' && lastBallResult === 'W' ? { scale: 1.2, y: -10 } : {}
            }
            transition={{ repeat: status === 'bowling' ? Infinity : 0, duration: 0.4 }}
          >
            {status === 'result' && lastBallResult === 'W' ? '🙌' : '🏃‍♂️'}
          </motion.div>
        </div>

        {/* The Ball */}
        <AnimatePresence>
          {(status === 'bowling' || status === 'hitting' || status === 'result') && (
            <motion.div
              className="absolute w-4 h-4 rounded-full bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.9)] border border-red-400 z-30"
              initial={{ x: 0, y: 150, scale: 0.8 }}
              animate={
                status === 'bowling' ? { x: 0, y: -100, scale: 1 } :
                status === 'hitting' || status === 'result' ? { 
                  x: lastBallResult === 'W' ? 0 : hitDirection.x, 
                  y: lastBallResult === 'W' ? -80 : hitDirection.y,
                  scale: lastBallResult === 'W' ? 0.5 : 1.2,
                  opacity: lastBallResult === 'W' ? 0 : 1
                } :
                { x: 0, y: 150 }
              }
              transition={{ 
                duration: status === 'bowling' ? getBallDuration() : 0.6,
                ease: "circOut"
              }}
            />
          )}
        </AnimatePresence>

        {/* Result Display */}
        <AnimatePresence>
          {status === 'result' && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center z-40"
              initial={{ scale: 0, opacity: 0, rotate: -10 }}
              animate={{ scale: 1.2, opacity: 1, rotate: 0 }}
              exit={{ scale: 2, opacity: 0 }}
            >
              <div className={`text-9xl font-black drop-shadow-[0_0_30px_rgba(0,0,0,0.8)] ${getResultColor(lastBallResult!)}`}>
                {lastBallResult === 'W' ? 'OUT!' : 
                 lastBallResult === 0 ? 'DOT' :
                 lastBallResult === 6 ? 'SIX!' :
                 lastBallResult === 4 ? 'FOUR!' :
                 `${lastBallResult}`}
              </div>
              {lastBallResult !== 'W' && lastBallResult !== 0 && (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-white font-bold text-xl mt-4 bg-black/50 px-6 py-2 rounded-full backdrop-blur-sm"
                >
                  CRACKING HIT! ⚡
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Over Progress */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <div className="text-xs font-bold text-white/40 uppercase tracking-widest">Current Over</div>
          <div className="flex gap-1">
            {[...Array(6)].map((_, i) => {
              const res = overHistory[i];
              return (
                <div 
                  key={i} 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${
                    res === undefined ? 'bg-white/5 border-white/10 text-white/20' :
                    res === 'W' ? 'bg-red-500/20 border-red-500 text-red-500' :
                    'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  }`}
                >
                  {res === undefined ? i + 1 : res}
                </div>
              );
            })}
          </div>
        </div>

        {/* Game Info */}
        <div className="mt-auto flex flex-col items-center">
          <div className="text-white/60 text-sm font-medium mb-1">
            {status === 'waiting' && 'Place your bet for the next ball!'}
            {status === 'bowling' && 'Bowler is running in...'}
            {status === 'hitting' && 'It\'s a hit!'}
            {status === 'wicket' && 'WICKET! Game Over'}
            {status === 'over_ended' && 'Over Completed!'}
          </div>
          <div className="text-4xl font-black text-white tracking-tighter">
            BALL {6 - ballsRemaining + (status === 'waiting' ? 1 : 0)} / 6
          </div>
        </div>
      </div>

      {/* Player count */}
      <div className="absolute top-4 right-4 bg-black/40 backdrop-blur px-4 py-2 rounded-lg text-sm font-semibold text-emerald-400 border border-white/10">
        👥 {ballsRemaining} balls left in over
      </div>
    </div>
  );
}
