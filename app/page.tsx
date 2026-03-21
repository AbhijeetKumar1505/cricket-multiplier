'use client';

import { useState, useEffect } from 'react';
import GameArena from '@/components/game/GameArena';
import BettingControls from '@/components/game/BettingControls';
import LiveChat from '@/components/game/LiveChat';
import StatsPanel from '@/components/game/StatsPanel';
import Leaderboard from '@/components/game/Leaderboard';
import Achievements from '@/components/game/Achievements';
import ActivityFeed from '@/components/game/ActivityFeed';
import InfoSection from '@/components/game/InfoSection';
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
        <div className="text-2xl font-black text-emerald-400 animate-pulse">
          🏏 Loading Cricket Arena...
        </div>
      </main>
    );
  }

  return (
    <GameProvider>
      <Achievements />
      <Confetti />
      <main className="min-h-screen bg-slate-950 text-slate-50" suppressHydrationWarning>
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-emerald-400 via-green-300 to-yellow-500 bg-clip-text text-transparent">
                🏏 Cricket Casino
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                The Ultimate Over-by-Over Betting Experience • Play Money Only
              </p>
            </div>
          </div>

          {/* Main Game Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            {/* Left - Game Arena & Controls */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {/* Game Arena - Cricket Field & Ball Animation */}
              <GameArena />
              
              {/* Integrated Betting Controls */}
              <BettingControls />
            </div>

            {/* Right Sidebar */}
            <div className="flex flex-col gap-4">
              {/* Stats Panel */}
              <StatsPanel />

              {/* Activity Feed */}
              <ActivityFeed />

              {/* Leaderboard */}
              <Leaderboard />
              
              {/* Live Chat */}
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
