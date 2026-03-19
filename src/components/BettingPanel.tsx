/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GameStatus, Bet } from '../types';
import { Coins, IndianRupee, TrendingUp, Zap } from 'lucide-react';

interface BettingPanelProps {
  status: GameStatus;
  multiplier: number;
  balance: number;
  onBet: (amount: number) => void;
  onCashOut: () => void;
  currentBet: Bet | null;
}

export const BettingPanel: React.FC<BettingPanelProps> = ({
  status,
  multiplier,
  balance,
  onBet,
  onCashOut,
  currentBet,
}) => {
  const [betAmount, setBetAmount] = useState<number>(10);
  const [aiAssist, setAiAssist] = useState(false);
  const [targetMultiplier, setTargetMultiplier] = useState<number | null>(null);

  const canBet = status === GameStatus.WAITING && !currentBet && balance >= betAmount;
  const canCashOut = status === GameStatus.PLAYING && currentBet && !currentBet.cashedOut;

  // AI Assist Logic
  React.useEffect(() => {
    if (canBet && aiAssist) {
      // Pick a target for the next round
      setTargetMultiplier(1.5 + Math.random() * 2);
    }
  }, [canBet, aiAssist]);

  React.useEffect(() => {
    if (aiAssist && canCashOut && targetMultiplier) {
      if (multiplier >= targetMultiplier) {
        onCashOut();
        setTargetMultiplier(null);
      }
    }
  }, [aiAssist, canCashOut, multiplier, onCashOut, targetMultiplier]);

  return (
    <div className="w-full bg-zinc-900 rounded-3xl border border-zinc-800 shadow-2xl p-6 flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
          <Coins className="w-4 h-4 text-emerald-400" />
          <span className="text-emerald-400 font-bold tracking-tight">{balance.toFixed(2)}</span>
        </div>
        <button 
          onClick={() => setAiAssist(!aiAssist)}
          className={`flex items-center gap-2 px-4 py-2 border rounded-2xl transition-all ${aiAssist ? 'bg-amber-500/20 border-amber-500/50 text-amber-400' : 'bg-zinc-800/50 border-zinc-700/50 text-zinc-500'}`}
        >
          <Zap className={`w-4 h-4 ${aiAssist ? 'text-amber-400' : 'text-zinc-500'}`} />
          <span className="text-[10px] font-bold uppercase tracking-widest">{aiAssist ? 'AI Assist ON' : 'AI Assist OFF'}</span>
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-zinc-500">
            <IndianRupee className="w-4 h-4" />
          </div>
          <input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(Math.max(1, Number(e.target.value)))}
            disabled={!canBet}
            className="w-full h-16 bg-zinc-950 border border-zinc-800 rounded-2xl pl-12 pr-4 text-2xl font-bold tracking-tighter text-zinc-100 focus:outline-none focus:border-emerald-500/50 transition-colors disabled:opacity-50"
          />
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[10, 50, 100, 500].map((amount) => (
            <button
              key={amount}
              onClick={() => setBetAmount(amount)}
              disabled={!canBet}
              className="h-10 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 rounded-xl text-xs font-bold text-zinc-400 transition-colors"
            >
              +{amount}
            </button>
          ))}
        </div>
      </div>

      {canCashOut ? (
        <button
          onClick={onCashOut}
          className="w-full h-20 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-zinc-950 font-black text-3xl uppercase tracking-tighter rounded-2xl shadow-[0_0_40px_rgba(16,185,129,0.3)] transition-all flex flex-col items-center justify-center"
        >
          <span>Cash Out</span>
          <span className="text-sm font-bold opacity-70">
            {(currentBet!.amount * multiplier).toFixed(2)}
          </span>
        </button>
      ) : (
        <button
          onClick={() => onBet(betAmount)}
          disabled={!canBet}
          className="w-full h-20 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-600 active:scale-95 text-zinc-950 font-black text-3xl uppercase tracking-tighter rounded-2xl transition-all flex items-center justify-center gap-3"
        >
          <TrendingUp className="w-8 h-8" />
          <span>Place Bet</span>
        </button>
      ) }

      {currentBet && currentBet.cashedOut && (
        <div className="flex flex-col items-center gap-1 animate-bounce">
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500">Win!</span>
          <span className="text-2xl font-black text-emerald-400">+{currentBet.winAmount?.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
};
