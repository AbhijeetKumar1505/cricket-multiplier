'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { playSound } from '@/lib/sounds';

export type GameStatus = 'waiting' | 'running' | 'crashed';

export interface Bet {
  userId: string;
  amount: number;
  status: 'pending' | 'won' | 'lost' | 'cashed_out';
  cashOutMultiplier?: number;
}

interface GameContextType {
  // Game state
  status: GameStatus;
  multiplier: number;
  crashPoint: number;
  roundId: string;
  userStrategy: { avgCashOut: number; totalRounds: number };
  
  // User state
  userId: string;
  balance: number;
  currentBet: number;
  userBetStatus: 'pending' | 'won' | 'lost' | 'cashed_out' | null;
  
  // Actions
  placeBet: (amount: number) => void;
  cashOut: () => void;
  startGame: () => void;
  setBetAmount: (amount: number) => void;
  addChatMessage: (message: string) => void;
  
  // Observers
  bets: Bet[];
  chatMessages: { userId: string; username: string; message: string; timestamp: number }[];
  multiplierHistory: number[];
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userId, setUserId] = useState('player_guest');
  const [balance, setBalance] = useState(1000);
  const [currentBet, setCurrentBet] = useState(0);
  const [status, setStatus] = useState<GameStatus>('waiting');
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState(0);
  const [roundId, setRoundId] = useState('round_0');
  const [userBetStatus, setUserBetStatus] = useState<'pending' | 'won' | 'lost' | 'cashed_out' | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [multiplierHistory, setMultiplierHistory] = useState<number[]>([]);
  const [userStrategy, setUserStrategy] = useState({ 
    avgCashOut: 0, 
    totalRounds: 0,
    consecutiveWins: 0,
    riskAppetite: 0.5, // 0 to 1, calculated from bet sizes and cashout points
    lastBetChange: 0 // -1 (decreased), 0 (same), 1 (increased)
  });

  // Initialize userId on client side to avoid hydration mismatch
  useEffect(() => {
    const savedId = localStorage.getItem('cricket_crash_user_id');
    if (savedId) {
      setUserId(savedId);
    } else {
      const newId = `player_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('cricket_crash_user_id', newId);
      setUserId(newId);
    }
  }, []);

  // Generate crash point for this round (provably fair simulation)
  const generateCrashPoint = useCallback(() => {
    const rand = Math.random();
    
    // 3% house edge (instant crash at 1.00x)
    if (rand < 0.03) return 1.00;
    
    // Standard crash game distribution: 1 / (1 - X)
    // We use a slightly modified version to ensure a fair but realistic curve
    const adjustedRand = (rand - 0.03) / 0.97;
    let crash = 0.99 / (1 - adjustedRand);
    
    // Cap at 500x for a more realistic "local" game feel, and ensure min 1.01x
    crash = Math.min(Math.max(1.01, crash), 500);
    
    // Add a bit of jitter to the higher end to make it feel less mathematical
    if (crash > 10) {
      crash = crash * (0.95 + Math.random() * 0.1);
    }

    return parseFloat(crash.toFixed(2));
  }, []);

  // Game loop logic
  const [gameLoopInterval, setGameLoopInterval] = useState<NodeJS.Timeout | null>(null);

  const startGame = useCallback(() => {
    if (status !== 'waiting') return;

    // Generate crash point
    const crash = generateCrashPoint();
    setCrashPoint(crash);

    // Start game
    setStatus('running');
    setMultiplier(1.0);
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      // Standard exponential growth for crash games
      const currentMultiplier = Math.pow(1.06, elapsed / 100);

      if (currentMultiplier >= crash) {
        // Game crashed
        playSound('crash');
        setMultiplier(crash);
        setStatus('crashed');
        clearInterval(interval);
        setGameLoopInterval(null);

        // Determine winner/loser
        setBets(prev => prev.map(bet => 
          bet.status === 'pending' ? { ...bet, status: 'lost' } : bet
        ));

        if (userBetStatus === 'pending') {
          setUserBetStatus('lost');
          // Update strategy for "lost"
          setUserStrategy(prev => ({
            ...prev,
            totalRounds: prev.totalRounds + 1,
            avgCashOut: (prev.avgCashOut * prev.totalRounds + 0) / (prev.totalRounds + 1),
            consecutiveWins: 0,
            riskAppetite: Math.max(0, prev.riskAppetite - 0.05)
          }));
        }

        setMultiplierHistory(prev => [crash, ...prev].slice(0, 10));
        
        // Reset to waiting after a delay
        setTimeout(() => {
          setStatus('waiting');
          setRoundId(`round_${Date.now()}`);
          setBets([]);
          setUserBetStatus(null);
          setMultiplier(1.0);
        }, 4000);
      } else {
        setMultiplier(parseFloat(currentMultiplier.toFixed(2)));
      }
    }, 50);

    setGameLoopInterval(interval);
  }, [status, generateCrashPoint, userBetStatus]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (gameLoopInterval) clearInterval(gameLoopInterval);
    };
  }, [gameLoopInterval]);

  const placeBet = useCallback((amount: number) => {
    if (status !== 'waiting' || amount > balance) return;

    playSound('bet');
    setBalance(prev => prev - amount);
    
    // Track bet change for AI learning
    setUserStrategy(prev => ({
      ...prev,
      lastBetChange: amount > currentBet ? 1 : (amount < currentBet ? -1 : 0),
      riskAppetite: Math.min(1, prev.riskAppetite + (amount / balance) * 0.1)
    }));
    
    setCurrentBet(amount);
    setUserBetStatus('pending');
    
    // Add to bets list
    setBets(prev => [...prev, {
      userId,
      amount,
      status: 'pending',
    }]);

    // AI players place bets
    setTimeout(() => {
      const aiCount = Math.floor(2 + Math.random() * 4);
      for (let i = 0; i < aiCount; i++) {
        const aiBet = Math.floor(50 + Math.random() * 500);
        setBets(prev => [...prev, {
          userId: `ai_${i}`,
          amount: aiBet,
          status: 'pending',
        }]);
      }
    }, 500);
  }, [status, balance, userId, currentBet]);

  const cashOut = useCallback(() => {
    if (status !== 'running' || userBetStatus !== 'pending' || currentBet === 0) return;

    playSound('cashout');
    const winnings = Math.floor(currentBet * multiplier);
    setBalance(prev => prev + winnings);
    setUserBetStatus('cashed_out');
    
    // Update AI strategy learning
    setUserStrategy(prev => ({
      ...prev,
      totalRounds: prev.totalRounds + 1,
      avgCashOut: (prev.avgCashOut * prev.totalRounds + multiplier) / (prev.totalRounds + 1),
      consecutiveWins: prev.consecutiveWins + 1,
      riskAppetite: Math.min(1, prev.riskAppetite + (multiplier > 2 ? 0.1 : -0.05))
    }));

    setBets(prev => prev.map(bet =>
      bet.userId === userId
        ? { ...bet, status: 'won', cashOutMultiplier: multiplier }
        : bet
    ));
  }, [status, userBetStatus, currentBet, multiplier, userId]);

  const setBetAmount = (amount: number) => {
    if (status === 'waiting') {
      setCurrentBet(Math.min(amount, balance));
    }
  };

  const addChatMessage = (message: string) => {
    setChatMessages(prev => [...prev.slice(-9), {
      userId,
      username: `Player ${userId.slice(-4)}`,
      message,
      timestamp: Date.now(),
    }]);
  };

  return (
    <GameContext.Provider value={{
      status,
      multiplier,
      crashPoint,
      roundId,
      userId,
      balance,
      currentBet,
      userBetStatus,
      userStrategy,
      placeBet,
      cashOut,
      setBetAmount,
      addChatMessage,
      startGame,
      bets,
      chatMessages,
      multiplierHistory,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
};
