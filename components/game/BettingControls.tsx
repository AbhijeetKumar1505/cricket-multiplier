'use client';

import { useGame } from '@/context/GameContext';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { playSound } from '@/lib/sounds';

export default function BettingControls() {
  const { 
    status, 
    betAmount, 
    setBetAmount, 
    placeBet, 
    cashOut, 
    bowlBall,
    accumulatedMultiplier,
    currentBet,
    ballsRemaining,
    resetOver,
    balance
  } = useGame();

  const [inputAmount, setInputAmount] = useState(betAmount?.toString() || '10');

  const handleBet = () => {
    const amount = parseFloat(inputAmount);
    if (amount > 0 && amount <= balance) {
      setBetAmount(amount);
      placeBet(amount);
      playSound('bet');
    }
  };

  const handleCashOut = () => {
    cashOut();
    playSound('cashout');
  };

  const handleBowl = () => {
    bowlBall();
    playSound('start');
  };

  const isWaiting = status === 'waiting';
  const isGameOver = status === 'wicket' || status === 'over_ended';

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bet Input Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Bet Amount</label>
            <span className="text-xs font-medium text-emerald-400">Balance: ${balance.toLocaleString()}</span>
          </div>
          
          <div className="relative">
            <input
              type="number"
              value={inputAmount}
              onChange={(e) => setInputAmount(e.target.value)}
              disabled={!isWaiting}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-2xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-50 transition-all"
              placeholder="0.00"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
              {[10, 50, 100].map((val) => (
                <button
                  key={val}
                  onClick={() => setInputAmount((prev) => (parseFloat(prev || '0') + val).toString())}
                  disabled={!isWaiting}
                  className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-bold text-white/60 transition-colors"
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleBet}
              disabled={!isWaiting || parseFloat(inputAmount) <= 0 || parseFloat(inputAmount) > balance}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-white/20 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-900/20 transition-all active:scale-95 flex flex-col items-center justify-center"
            >
              <span className="text-lg">PLACE BET</span>
              <span className="text-[10px] opacity-60">FOR NEXT BALL</span>
            </button>

            <button
              onClick={handleBowl}
              disabled={!isWaiting || currentBet <= 0}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-white/20 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-900/20 transition-all active:scale-95 flex flex-col items-center justify-center"
            >
              <span className="text-lg">BOWL BALL</span>
              <span className="text-[10px] opacity-60">START ACTION</span>
            </button>
          </div>
        </div>

        {/* Cashout & Status Section */}
        <div className="flex flex-col justify-between gap-4">
          <div className="bg-black/40 rounded-xl p-4 border border-white/5 flex flex-col justify-center items-center min-h-[100px]">
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Accumulated Multiplier</div>
            <motion.div 
              key={accumulatedMultiplier}
              initial={{ scale: 1.2, color: '#10b981' }}
              animate={{ scale: 1, color: '#fff' }}
              className="text-5xl font-black tracking-tighter"
            >
              {accumulatedMultiplier.toFixed(2)}x
            </motion.div>
            <div className="text-[10px] text-white/30 mt-1">Based on runs scored this over</div>
          </div>

          {isGameOver ? (
            <button
              onClick={resetOver}
              className="w-full bg-white text-black font-black py-5 rounded-xl text-xl shadow-xl hover:bg-white/90 transition-all active:scale-95"
            >
              NEW OVER
            </button>
          ) : (
            <button
              onClick={handleCashOut}
              disabled={accumulatedMultiplier <= 0 || !isWaiting}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-white/20 text-black font-black py-5 rounded-xl text-xl shadow-xl shadow-orange-900/20 transition-all active:scale-95 flex flex-col items-center"
            >
              <span>CASH OUT</span>
              <span className="text-xs opacity-70">
                WIN: ${(currentBet * Math.max(1, accumulatedMultiplier)).toFixed(2)}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Game Stats Bar */}
      <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Current Bet</div>
          <div className="text-lg font-bold text-white">${currentBet.toFixed(2)}</div>
        </div>
        <div className="text-center border-x border-white/5">
          <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Balls Left</div>
          <div className="text-lg font-bold text-emerald-400">{ballsRemaining}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Potential Win</div>
          <div className="text-lg font-bold text-yellow-500">
            ${(currentBet * Math.max(1, accumulatedMultiplier)).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
