'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { playSound } from '@/lib/sounds';

export type GameStatus = 'waiting' | 'bowling' | 'hitting' | 'result' | 'over_ended' | 'wicket';

export interface Bet {
  userId: string;
  amount: number;
  status: 'pending' | 'won' | 'lost' | 'cashed_out';
  cashOutMultiplier?: number;
}

interface GameContextType {
  // Game state
  status: GameStatus;
  multiplier: number; // Current ball multiplier
  accumulatedMultiplier: number; // Total multiplier for the over
  ballsRemaining: number;
  lastBallResult: number | 'W' | null;
  roundId: string;
  
  // User state
  userId: string;
  balance: number;
  betAmount: number;
  currentBet: number;
  bowlerType: 'Fast' | 'Spin' | 'Swing';
  userBetStatus: 'pending' | 'won' | 'lost' | 'cashed_out' | null;
  
  // Actions
  placeBet: (amount: number) => void;
  cashOut: () => void;
  bowlBall: () => void;
  setBetAmount: (amount: number) => void;
  addChatMessage: (message: string) => void;
  resetOver: () => void;
  
  // Observers
  bets: Bet[];
  chatMessages: { userId: string; username: string; message: string; timestamp: number }[];
  overHistory: (number | 'W')[];
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userId, setUserId] = useState('player_guest');
  const [balance, setBalance] = useState(1000);
  const [betAmount, setBetAmount] = useState(10);
  const [currentBet, setCurrentBet] = useState(0);
  const [status, setStatus] = useState<GameStatus>('waiting');
  const [multiplier, setMultiplier] = useState(1.0);
  const [accumulatedMultiplier, setAccumulatedMultiplier] = useState(1.0);
  const [ballsRemaining, setBallsRemaining] = useState(6);
  const [lastBallResult, setLastBallResult] = useState<number | 'W' | null>(null);
  const [roundId, setRoundId] = useState('round_0');
  const [userBetStatus, setUserBetStatus] = useState<'pending' | 'won' | 'lost' | 'cashed_out' | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [overHistory, setOverHistory] = useState<(number | 'W')[]>([]);
  const [bowlerType, setBowlerType] = useState<'Fast' | 'Spin' | 'Swing'>('Fast');

  // Initialize userId on client side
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

  const resetOver = useCallback(() => {
    setStatus('waiting');
    setBallsRemaining(6);
    setAccumulatedMultiplier(1.0);
    setOverHistory([]);
    setLastBallResult(null);
    setUserBetStatus(null);
    setCurrentBet(0);
    setRoundId(`over_${Date.now()}`);
    
    // Rotate bowler
    const types: ('Fast' | 'Spin' | 'Swing')[] = ['Fast', 'Spin', 'Swing'];
    setBowlerType(types[Math.floor(Math.random() * types.length)]);
  }, []);

  const bowlBall = useCallback(() => {
    if (status !== 'waiting' || ballsRemaining === 0) return;

    setStatus('bowling');
    
    // Simulate bowling time
    setTimeout(() => {
      setStatus('hitting');
      
      // Simulate hitting time
      setTimeout(() => {
        // Generate result with biased probability and realistic behavior
        const rand = Math.random();
        let result: number | 'W';
        
        // Calculate dynamic probabilities based on over context
        const consecutiveDots = overHistory.slice(-2).filter(h => h === 0).length;
        const lastWasBigHit = overHistory.length > 0 && (overHistory[overHistory.length - 1] === 4 || overHistory[overHistory.length - 1] === 6);
        
        // Base Wicket Chance: 15% (More balanced)
        // +5% if under pressure (consecutive dots)
        // +8% if trying to follow up a big hit (risk)
        // +3% for Spin bowlers
        let wicketChance = 0.15;
        if (consecutiveDots >= 2) wicketChance += 0.05;
        if (lastWasBigHit) wicketChance += 0.08;
        if (bowlerType === 'Spin') wicketChance += 0.03;
        
        // Cap wicket chance at 35% to keep it exciting but fair
        wicketChance = Math.min(wicketChance, 0.35);

        if (rand < wicketChance) {
          result = 'W';
        } else {
          // Adjust remaining probability for runs
          const runRand = Math.random();
          // Improved run distribution
          if (runRand < 0.30) result = 0;      // Dot ball (30% of non-wickets)
          else if (runRand < 0.70) result = 1; // Single (40% of non-wickets)
          else if (runRand < 0.85) result = 2; // Double (15% of non-wickets)
          else if (runRand < 0.95) result = 4; // Boundary (10% of non-wickets)
          else result = 6;                     // Maximum (5% of non-wickets)
        }

        setLastBallResult(result);
        setStatus('result');
        
        if (result === 'W') {
          playSound('crash');
          setAccumulatedMultiplier(0);
          setUserBetStatus('lost');
          setOverHistory(prev => [...prev, 'W']);
          
          setTimeout(() => {
            setStatus('wicket');
            setTimeout(resetOver, 3000);
          }, 2000);
        } else {
          playSound('multiplier');
          // Multiplier logic: 0 runs = 0.95x (slight decay), 1 = 1.2x, 2 = 1.6x, 4 = 3.0x, 6 = 5.0x
          // This feels more rewarding while still having a slight house edge on dots.
          const multipliers: Record<number, number> = {
            0: 0.95,
            1: 1.2,
            2: 1.6,
            4: 3.0,
            6: 5.0
          };
          
          const ballMultiplier = multipliers[result as number];
          setAccumulatedMultiplier(prev => parseFloat((prev * ballMultiplier).toFixed(2)));
          
          setOverHistory(prev => [...prev, result as number]);
          setBallsRemaining(prev => prev - 1);

          setTimeout(() => {
            if (ballsRemaining <= 1) {
              setStatus('over_ended');
              setTimeout(resetOver, 3000);
            } else {
              setStatus('waiting');
            }
          }, 2000);
        }
      }, 1000);
    }, 1500);
  }, [status, ballsRemaining, overHistory, bowlerType, resetOver]);

  const placeBet = useCallback((amount: number) => {
    if (status !== 'waiting' || amount > balance) return;

    playSound('bet');
    setBalance(prev => prev - amount);
    setCurrentBet(prev => prev + amount);
    setUserBetStatus('pending');
    
    setBets(prev => [...prev, {
      userId,
      amount,
      status: 'pending',
    }]);
  }, [status, balance, userId]);

  const cashOut = useCallback(() => {
    if (status !== 'waiting' || userBetStatus !== 'pending' || currentBet === 0) return;

    // Use the accumulatedMultiplier directly for better player feel
    const finalMultiplier = accumulatedMultiplier;
    
    playSound('cashout');
    const winnings = Math.floor(currentBet * finalMultiplier);
    setBalance(prev => prev + winnings);
    setUserBetStatus('cashed_out');
    
    setBets(prev => prev.map(bet =>
      bet.userId === userId
        ? { ...bet, status: 'won', cashOutMultiplier: finalMultiplier }
        : bet
    ));

    setCurrentBet(0);
  }, [status, userBetStatus, currentBet, userId, accumulatedMultiplier]);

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
      multiplier: typeof lastBallResult === 'number' ? lastBallResult : 0,
      accumulatedMultiplier,
      ballsRemaining,
      lastBallResult,
      roundId,
      userId,
      balance,
      betAmount,
      currentBet,
      bowlerType,
      userBetStatus,
      placeBet,
      cashOut,
      setBetAmount,
      addChatMessage,
      bowlBall,
      resetOver,
      bets,
      chatMessages,
      overHistory,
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
