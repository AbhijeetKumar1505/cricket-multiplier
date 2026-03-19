'use client';

import { useState, useEffect } from 'react';
import GameArena from '@/components/game/GameArena';
import GameControl from '@/components/game/GameControl';
import BetPanel from '@/components/game/BetPanel';
import LiveChat from '@/components/game/LiveChat';
import StatsPanel from '@/components/game/StatsPanel';
import Leaderboard from '@/components/game/Leaderboard';
import Achievements from '@/components/game/Achievements';
import ActivityFeed from '@/components/game/ActivityFeed';
import InfoSection from '@/components/game/InfoSection';
import MultiplierChart from '@/components/game/MultiplierChart';
import Confetti from '@/components/game/Confetti';
import { GameProvider } from '@/context/GameContext';

export default function Home() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <main className="min-h-screen bg-[#0f172a] text-[#f8fafc] flex items-center justify-center">
        <div className="text-2xl font-black text-orange-400 animate-pulse">
          🏏 Loading Cricket Crash...
        </div>
      </main>
    );
  }

  return (
    <GameProvider>
      <Achievements />
      <Confetti />
      <main className="min-h-screen bg-background text-foreground" suppressHydrationWarning>
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-orange-400 via-yellow-300 to-red-500 bg-clip-text text-transparent">
                🏏 Cricket Crash
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Highly Addictive Multiplier Game • Play Money Only
              </p>
            </div>
          </div>

          {/* Main Game Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            {/* Left - Game Arena & Control */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {/* Game Arena - Ball climbing multiplier animation */}
              <GameArena />
              
              {/* Control Panel - Bet & Cashout buttons */}
              <GameControl />

              {/* Multiplier Chart */}
              <MultiplierChart />
            </div>

            {/* Right Sidebar */}
            <div className="flex flex-col gap-4">
              {/* Betting Panel - Place bets */}
              <BetPanel />
              
              {/* Stats Panel */}
              <StatsPanel />

              {/* Activity Feed */}
              <ActivityFeed />

              {/* Leaderboard */}
              <Leaderboard />
              
              {/* Live Chat - See other players */}
              <LiveChat />
            </div>
          </div>

          {/* Info Section */}
          <InfoSection />
        </div>
      </main>
    </GameProvider>
  );
}
