/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, TrendingUp, User, Medal } from 'lucide-react';

interface LeaderboardProps {
  topWinners: { uid: string; displayName: string; totalWins: number }[];
  recentBigWins: { uid: string; displayName: string; amount: number; multiplier: number }[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ topWinners, recentBigWins }) => {
  return (
    <div className="w-full h-full bg-zinc-900 rounded-3xl border border-zinc-800 shadow-2xl flex flex-col overflow-hidden">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-bold text-zinc-200 uppercase tracking-widest">Leaderboard</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Top Players</span>
          {topWinners.map((player, index) => (
            <div key={player.uid} className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-2xl border border-zinc-700/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center bg-zinc-900 rounded-xl">
                  {index === 0 ? <Medal className="w-4 h-4 text-amber-400" /> : <span className="text-xs font-bold text-zinc-500">{index + 1}</span>}
                </div>
                <span className="text-sm font-bold text-zinc-200">{player.displayName}</span>
              </div>
              <span className="text-sm font-black text-amber-400">₹{player.totalWins.toFixed(0)}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Recent Big Wins</span>
          {recentBigWins.map((win) => (
            <div key={win.uid + win.amount} className="flex items-center justify-between p-3 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center bg-emerald-500/10 rounded-xl">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-zinc-200">{win.displayName}</span>
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{win.multiplier.toFixed(2)}x</span>
                </div>
              </div>
              <span className="text-sm font-black text-emerald-400">+₹{win.amount.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
