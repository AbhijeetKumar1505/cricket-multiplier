/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { GameStatus } from '../types';

interface MultiplierDisplayProps {
  status: GameStatus;
  multiplier: number;
  history: { time: number; value: number }[];
}

export const MultiplierDisplay: React.FC<MultiplierDisplayProps> = ({ status, multiplier, history }) => {
  const chartData = useMemo(() => history, [history]);

  return (
    <div className="relative w-full h-80 bg-zinc-900 rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden p-6 flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col">
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Multiplier</span>
          <h2 className={`text-6xl font-bold tracking-tighter ${status === GameStatus.CRASHED ? 'text-rose-500' : 'text-emerald-400'}`}>
            {multiplier.toFixed(2)}x
          </h2>
        </div>
        {status === GameStatus.CRASHED && (
          <div className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-full">
            <span className="text-rose-500 font-bold text-sm uppercase tracking-widest">Crashed</span>
          </div>
        )}
      </div>

      <div className="flex-1 w-full opacity-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line
              type="monotone"
              dataKey="value"
              stroke={status === GameStatus.CRASHED ? '#f43f5e' : '#10b981'}
              strokeWidth={3}
              dot={false}
              animationDuration={0}
            />
            <XAxis dataKey="time" hide />
            <YAxis domain={[1, 'auto']} hide />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {status === GameStatus.WAITING && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
            <span className="text-zinc-400 font-medium animate-pulse">Waiting for Next Over...</span>
          </div>
        </div>
      )}
    </div>
  );
};
