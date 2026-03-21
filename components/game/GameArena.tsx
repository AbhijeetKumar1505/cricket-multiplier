'use client';

import { useGame } from '@/context/GameContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { playSound } from '@/lib/sounds';

export default function GameArena() {
  const { status, lastBallResult, ballsRemaining, overHistory, bowlerType } = useGame();
  const [ballPos, setBallPos] = useState({ x: 0, y: 150 }); // Start at bowler end
  const [hitDirection, setHitDirection] = useState({ x: 0, y: 0 });

  const [speed, setSpeed] = useState<number | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (status === 'bowling') {
      // Generate a realistic speed based on bowler type
      const baseSpeed = bowlerType === 'Fast' ? 140 : bowlerType === 'Swing' ? 130 : 85;
      const variance = Math.random() * 10 - 5;
      setSpeed(parseFloat((baseSpeed + variance).toFixed(1)));
      
      setBallPos({ x: 0, y: 180 });
    } else if (status === 'hitting') {
      const angle = (Math.random() - 0.5) * Math.PI;
      const distance = lastBallResult === 6 ? 400 : lastBallResult === 4 ? 300 : 150;
      
      setHitDirection({
        x: Math.cos(angle - Math.PI/2) * distance,
        y: Math.sin(angle - Math.PI/2) * distance
      });

      if (lastBallResult === 6 || lastBallResult === 4) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      }
    } else if (status === 'result') {
      if (lastBallResult === 'W') {
        playSound('wicket_stumps');
      } else if (lastBallResult === 6) {
        playSound('hit_six');
      } else if (lastBallResult === 4) {
        playSound('hit_four');
      } else if (lastBallResult !== 0 && lastBallResult !== null) {
        playSound('hit_single');
      } else if (lastBallResult === 0) {
        playSound('multiplier');
      }
    } else if (status === 'waiting' || status === 'over_ended') {
      setBallPos({ x: 0, y: 180 });
      setHitDirection({ x: 0, y: 0 });
      setSpeed(null);
    }
  }, [status, lastBallResult, bowlerType]);

  const getBallDuration = () => {
    if (bowlerType === 'Fast') return 0.5;
    if (bowlerType === 'Swing') return 0.7;
    return 1.0;
  };

  const getResultColor = (res: number | 'W') => {
    if (res === 'W') return 'text-red-500';
    if (res === 6) return 'text-yellow-400';
    if (res === 4) return 'text-orange-400';
    if (res === 0) return 'text-slate-400';
    return 'text-white';
  };

  return (
    <motion.div 
      className={`bg-[#062006] rounded-2xl p-8 relative overflow-hidden min-h-[600px] flex flex-col justify-center items-center border border-white/10 shadow-2xl transition-all duration-500 perspective-[1000px] ${
        status === 'result' && lastBallResult === 6 ? 'ring-4 ring-yellow-400/50 shadow-[0_0_50px_rgba(250,204,21,0.3)]' :
        status === 'result' && lastBallResult === 4 ? 'ring-4 ring-orange-400/50 shadow-[0_0_50px_rgba(251,146,60,0.3)]' :
        status === 'wicket' ? 'ring-4 ring-red-500/50 grayscale-[0.5]' : ''
      }`}
      animate={
        (status === 'result' && (lastBallResult === 4 || lastBallResult === 6 || lastBallResult === 'W')) || isShaking
          ? { x: [0, -4, 4, -4, 4, 0], y: [0, 2, -2, 2, -2, 0] } 
          : {}
      }
      transition={{ duration: 0.2, repeat: (status === 'result' && lastBallResult === 'W') ? 10 : 5 }}
      suppressHydrationWarning
    >
      
      {/* Stadium Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#1a471a_0%,_#062006_100%)] opacity-50" />
      
      {/* Sky Gradient */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />

      {/* Floodlights */}
      <div className="absolute top-8 left-8 w-16 h-16 bg-white/20 rounded-full blur-2xl animate-pulse" />
      <div className="absolute top-8 right-8 w-16 h-16 bg-white/20 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-8 left-8 w-16 h-16 bg-white/20 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-8 right-8 w-16 h-16 bg-white/20 rounded-full blur-2xl animate-pulse" />

      {/* 3D Stadium Floor */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: 'rotateX(45deg) translateY(50px)', transformStyle: 'preserve-3d' }}>
        
        {/* Grass Field */}
        <div className="w-[1000px] h-[1000px] rounded-full border-[16px] border-white/5 relative overflow-hidden bg-[repeating-linear-gradient(90deg,_#1a471a_0px,_#1a471a_60px,_#143a14_60px,_#143a14_120px)] shadow-[0_0_150px_rgba(0,0,0,0.7)_inset]">
          {/* Boundary Rope */}
          <div className="absolute inset-8 rounded-full border-8 border-dashed border-white/10" />
          
          {/* Pitch Container */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-28 h-[350px] bg-[#cdaa7d] border-x-4 border-white/20 relative shadow-2xl overflow-hidden">
              {/* Pitch Texture / Wear */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_#000_0%,_transparent_70%)]" />
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-12 h-24 bg-black/10 rounded-full blur-xl" />
              <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-12 h-24 bg-black/10 rounded-full blur-xl" />

              {/* Crease lines */}
              <div className="absolute top-10 left-0 right-0 h-1.5 bg-white/60" />
              <div className="absolute bottom-10 left-0 right-0 h-1.5 bg-white/60" />
              
              {/* Pitch Mark (Bounce) */}
              <AnimatePresence>
                {status === 'bowling' && (
                  <>
                    <motion.div 
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 w-4 h-2 bg-black/20 rounded-full blur-sm"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1.5 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: getBallDuration() * 0.6, duration: 0.2 }}
                    />
                    <motion.div 
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 w-8 h-4 bg-white/10 rounded-full blur-md"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: [0, 0.4, 0], scale: [0.5, 2, 2.5] }}
                      transition={{ delay: getBallDuration() * 0.6, duration: 0.4 }}
                    />
                  </>
                )}
              </AnimatePresence>
              
              {/* Stumps (Top - Batsman end) */}
              <div className="absolute top-8 left-1/2 -translate-x-1/2 flex gap-2" style={{ transform: 'rotateX(-45deg)', transformOrigin: 'bottom' }}>
                <motion.div 
                  className="w-2 h-10 bg-orange-500 shadow-lg" 
                  animate={status === 'wicket' ? { rotate: 45, x: -30, y: -30, opacity: 0 } : { rotate: 0, x: 0, y: 0, opacity: 1 }}
                />
                <motion.div 
                  className="w-2 h-10 bg-orange-500 shadow-lg" 
                  animate={status === 'wicket' ? { rotate: -45, x: 30, y: -30, opacity: 0 } : { rotate: 0, x: 0, y: 0, opacity: 1 }}
                />
                <motion.div 
                  className="w-2 h-10 bg-orange-500 shadow-lg" 
                  animate={status === 'wicket' ? { rotate: 90, y: -40, opacity: 0 } : { rotate: 0, y: 0, opacity: 1 }}
                />
              </div>

              {/* Stumps (Bottom - Bowler end) */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2" style={{ transform: 'rotateX(-45deg)', transformOrigin: 'bottom' }}>
                <div className="w-2 h-10 bg-orange-500 shadow-lg" />
                <div className="w-2 h-10 bg-orange-500 shadow-lg" />
                <div className="w-2 h-10 bg-orange-500 shadow-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Crowd Flash for Boundaries & Wickets */}
      <AnimatePresence>
        {status === 'result' && (lastBallResult === 4 || lastBallResult === 6 || lastBallResult === 'W') && (
          <motion.div 
            className={`absolute inset-0 z-10 ${lastBallResult === 'W' ? 'bg-red-500/20' : 'bg-white/30'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.1, repeat: lastBallResult === 'W' ? 12 : 8 }}
          />
        )}
      </AnimatePresence>

      {/* Arena Content (HUD and Players) */}
      <div className="relative z-20 w-full h-full flex flex-col items-center justify-between p-6">
        
        {/* Speed Gun (Top Center) */}
        <AnimatePresence>
          {speed && (
            <motion.div 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md px-4 py-1 rounded-full border border-white/20 flex items-center gap-2 shadow-2xl"
            >
              <span className="text-[10px] font-black text-white/60 uppercase">Speed</span>
              <span className="text-lg font-black text-yellow-400 font-mono">{speed} <span className="text-[10px]">km/h</span></span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Broadcast Scoreboard (Top Left) */}
        <div className="absolute top-6 left-6 flex flex-col gap-0 shadow-2xl overflow-hidden rounded-md border border-white/20">
          <div className="bg-blue-900 px-4 py-1 flex items-center justify-between gap-4">
            <span className="text-[10px] font-black text-white uppercase tracking-widest">LIVE OVER</span>
            <span className="text-[10px] font-black text-yellow-400 uppercase">BALL {6 - ballsRemaining + (status === 'waiting' ? 1 : 0)}/6</span>
          </div>
          <div className="bg-black/80 backdrop-blur-md px-4 py-2 flex gap-2">
            {[...Array(6)].map((_, i) => {
              const res = overHistory[i];
              return (
                <div 
                  key={i} 
                  className={`w-7 h-7 rounded-sm flex items-center justify-center text-[10px] font-black border transition-all duration-300 ${
                    res === undefined ? 'bg-white/5 border-white/10 text-white/20' :
                    res === 'W' ? 'bg-red-600 border-red-400 text-white scale-110 shadow-lg' :
                    res === 6 ? 'bg-yellow-500 border-yellow-300 text-black scale-110 shadow-lg' :
                    res === 4 ? 'bg-orange-500 border-orange-300 text-white scale-110 shadow-lg' :
                    'bg-emerald-600 border-emerald-400 text-white'
                  }`}
                >
                  {res === undefined ? i + 1 : res}
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Badge (Top Right) */}
        <div className="absolute top-6 right-6">
          <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-md border border-white/10 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-black text-white uppercase tracking-widest">
              {status === 'waiting' && 'Awaiting Delivery'}
              {status === 'bowling' && 'Bowler Running In'}
              {status === 'hitting' && 'In Play'}
              {status === 'result' && 'Ball Result'}
              {status === 'wicket' && 'Wicket Down'}
              {status === 'over_ended' && 'Over Complete'}
            </span>
          </div>
        </div>

        {/* Fielders */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Slip */}
          <motion.div 
            className="absolute top-[15%] left-[45%] text-2xl opacity-80"
            animate={status === 'hitting' ? { x: [0, -20, 0], y: [0, 10, 0] } : {}}
          >
            🧍
          </motion.div>
          {/* Mid Off */}
          <motion.div 
            className="absolute bottom-[30%] left-[20%] text-2xl opacity-80"
            animate={status === 'hitting' ? { x: [0, 30, 0], y: [0, -20, 0] } : {}}
          >
            🧍
          </motion.div>
          {/* Mid On */}
          <motion.div 
            className="absolute bottom-[30%] right-[20%] text-2xl opacity-80"
            animate={status === 'hitting' ? { x: [0, -30, 0], y: [0, -20, 0] } : {}}
          >
            🧍
          </motion.div>
          {/* Deep Midwicket */}
          <motion.div 
            className="absolute top-[40%] right-[10%] text-2xl opacity-80"
            animate={status === 'hitting' ? { x: [0, -50, 0], y: [0, 30, 0] } : {}}
          >
            🏃
          </motion.div>
          {/* Long Off */}
          <motion.div 
            className="absolute top-[30%] left-[10%] text-2xl opacity-80"
            animate={status === 'hitting' ? { x: [0, 50, 0], y: [0, 30, 0] } : {}}
          >
            🏃
          </motion.div>
        </div>
        
        {/* Batsman (Top) */}
        <div className="absolute top-20 flex flex-col items-center">
          <div className="absolute -bottom-2 w-12 h-4 bg-black/20 rounded-full blur-md" />
          
          {/* Batsman Stats Overlay (Waiting) */}
          <AnimatePresence>
            {status === 'waiting' && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="absolute -right-40 top-0 bg-black/60 backdrop-blur-md border border-white/10 p-2 rounded-md w-32 shadow-2xl"
              >
                <div className="text-[8px] font-black text-white/40 uppercase mb-1">Last 3 Balls</div>
                <div className="flex gap-1">
                  {overHistory.slice(-3).map((res, i) => (
                    <div key={i} className={`w-5 h-5 rounded-sm flex items-center justify-center text-[8px] font-bold border ${
                      res === 'W' ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-white/5 border-white/10 text-white'
                    }`}>
                      {res}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div 
            className="text-7xl drop-shadow-2xl relative z-10"
            initial={{ rotate: 0 }}
            animate={
              status === 'hitting' ? { 
                rotate: [0, -90, 45, 0], 
                x: [0, -15, 15, 0], 
                scale: [1, 1.3, 1.1, 1] 
              } : 
              status === 'wicket' ? { opacity: 0.5, y: 20, rotate: -20, scale: 0.8 } : 
              status === 'bowling' ? { rotate: -10 } : { rotate: 0 }
            }
            transition={{ 
              duration: status === 'hitting' ? 0.5 : 0.3,
              ease: "easeInOut"
            }}
          >
            🏏
          </motion.div>
          <div className="bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10 mt-2">
            <div className="text-[10px] font-black text-white uppercase tracking-widest">
              {status === 'wicket' ? 'OUT!' : 'Batsman'}
            </div>
          </div>
        </div>

        {/* Bowler (Bottom) */}
        <div className="absolute bottom-20 flex flex-col items-center">
          <div className="absolute -bottom-2 w-10 h-3 bg-black/20 rounded-full blur-md" />
          <div className="flex items-center gap-2 mb-2 bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10 relative z-10">
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Bowler</span>
            <span className="px-1.5 py-0.5 bg-emerald-500 rounded text-[8px] text-black font-black uppercase">{bowlerType}</span>
          </div>
          <motion.div 
            className="text-6xl drop-shadow-2xl relative z-10"
            animate={
              status === 'bowling' ? { y: [-20, 0], x: [0, 4, -4, 0], scale: [1, 1.1, 1] } : 
              status === 'result' && lastBallResult === 'W' ? { scale: 1.3, y: -20 } : {}
            }
            transition={{ repeat: status === 'bowling' ? Infinity : 0, duration: 0.4 }}
          >
            {status === 'result' && lastBallResult === 'W' ? '🙌' : '🏃‍♂️'}
          </motion.div>
        </div>

        {/* The Ball Shadow */}
        <AnimatePresence>
          {(status === 'bowling' || status === 'hitting' || status === 'result') && (
            <motion.div
              className="absolute w-4 h-2 bg-black/30 rounded-full blur-[2px] z-20"
              initial={{ x: 0, y: 180, opacity: 0 }}
              animate={
                status === 'bowling' ? { 
                  x: 0, 
                  y: [180, 0, -120],
                  opacity: [0.2, 0.5, 0.2],
                  scale: [1, 0.8, 1.2]
                } :
                status === 'hitting' || status === 'result' ? { 
                  x: lastBallResult === 'W' ? 0 : hitDirection.x * 1.5, 
                  y: lastBallResult === 'W' ? -100 : hitDirection.y * 1.5,
                  opacity: lastBallResult === 'W' ? 0 : 0.3,
                  scale: lastBallResult === 'W' ? 0.4 : 1.5
                } :
                { x: 0, y: 180, opacity: 0 }
              }
              transition={{ 
                duration: status === 'bowling' ? getBallDuration() : 0.8,
                ease: "circOut",
                times: status === 'bowling' ? [0, 0.6, 1] : [0, 1]
              }}
            />
          )}
        </AnimatePresence>

        {/* The Ball */}
        <AnimatePresence>
          {(status === 'bowling' || status === 'hitting' || status === 'result') && (
            <motion.div
              className="absolute w-6 h-6 rounded-full bg-red-600 shadow-[0_0_30px_rgba(220,38,38,1)] border-2 border-red-400 z-30"
              initial={{ x: 0, y: 180, scale: 0.8, z: 0 }}
              animate={
                status === 'bowling' ? { 
                  x: [0, 0, 0], 
                  y: [180, 0, -120], // Bounce at y=0
                  scale: [0.8, 0.6, 1.2], // Shrink at bounce, grow as it nears batsman
                  z: [0, 20, 50]
                } :
                status === 'hitting' || status === 'result' ? { 
                  x: lastBallResult === 'W' ? 0 : hitDirection.x * 1.5, 
                  y: lastBallResult === 'W' ? -100 : [ -120, hitDirection.y * 0.5, hitDirection.y * 1.5 ],
                  scale: lastBallResult === 'W' ? 0.4 : lastBallResult === 6 ? [1.2, 2.5, 1.5] : [1.2, 1.5, 1.2],
                  opacity: lastBallResult === 'W' ? 0 : 1,
                  z: lastBallResult === 6 ? [50, 200, 100] : [50, 100, 50]
                } :
                { x: 0, y: 180, scale: 0.8 }
              }
              transition={{ 
                duration: status === 'bowling' ? getBallDuration() : 0.8,
                ease: "circOut",
                times: status === 'bowling' ? [0, 0.6, 1] : [0, 0.5, 1]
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
              {lastBallResult === 'W' ? (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-red-600 px-12 py-6 rounded-lg border-4 border-white shadow-[0_0_50px_rgba(220,38,38,0.5)] flex flex-col items-center"
                >
                  <div className="text-white text-xl font-black uppercase tracking-[0.2em] mb-2">Decision</div>
                  <div className="text-white text-7xl font-black italic">OUT</div>
                </motion.div>
              ) : (
                <>
                  <div className={`text-9xl font-black drop-shadow-[0_0_30px_rgba(0,0,0,0.8)] ${getResultColor(lastBallResult!)}`}>
                    {lastBallResult === 0 ? 'DOT' :
                     lastBallResult === 6 ? 'SIX!' :
                     lastBallResult === 4 ? 'FOUR!' :
                     `${lastBallResult}`}
                  </div>
                  {lastBallResult !== 0 && (
                    <motion.div 
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="text-white font-bold text-xl mt-4 bg-black/50 px-6 py-2 rounded-full backdrop-blur-sm"
                    >
                      {lastBallResult === 6 ? 'OUT OF THE PARK! 🚀' : 
                       lastBallResult === 4 ? 'CRACKING BOUNDARY! ⚡' : 
                       'NICE SHOT! 🏏'}
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
