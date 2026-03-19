'use client';

import { useGame } from '@/context/GameContext';
import { motion } from 'framer-motion';
import { useState } from 'react';

export default function BetPanel() {
  const { status, balance, currentBet, placeBet, userBetStatus } = useGame();
  const [inputValue, setInputValue] = useState('');

  const quickBets = [50, 100, 250, 500];

  const handlePlaceBet = () => {
    const amount = inputValue ? parseInt(inputValue) : currentBet;
    if (amount > 0 && amount <= balance) {
      placeBet(amount);
      setInputValue('');
    }
  };

  const handleQuickBet = (amount: number) => {
    if (amount <= balance) {
      setInputValue(amount.toString());
      placeBet(amount);
    }
  };

  return (
    <motion.div
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-orange-500/20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">🎯</span> Betting Panel
      </h2>

      {/* Balance display */}
      <motion.div
        className="bg-gradient-to-r from-orange-600/20 to-yellow-600/20 rounded-lg p-4 mb-4 border border-orange-500/30"
        whileHover={{ scale: 1.02 }}
      >
        <p className="text-slate-400 text-sm mb-1">Your Balance</p>
        <motion.p
          className="text-3xl font-black text-orange-400"
          key={balance}
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 0.3 }}
        >
          {balance.toLocaleString()} 💰
        </motion.p>
      </motion.div>

      {/* Bet input */}
      <div className="mb-4">
        <label className="block text-sm font-semibold text-slate-300 mb-2">
          Bet Amount
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={status !== 'waiting' || userBetStatus !== null}
            placeholder="Enter amount"
            suppressHydrationWarning
            className="flex-1 bg-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Quick bet buttons */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {quickBets.map(amount => (
          <motion.button
            key={amount}
            onClick={() => handleQuickBet(amount)}
            disabled={status !== 'waiting' || amount > balance}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            suppressHydrationWarning
            className="bg-slate-700 hover:bg-cyan-600 disabled:bg-slate-800 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition-colors disabled:cursor-not-allowed"
          >
            +{amount}
          </motion.button>
        ))}
      </div>

      {/* Bet status */}
      {userBetStatus && (
        <motion.div
          className={`rounded-lg p-3 mb-4 text-sm font-semibold text-center ${
            userBetStatus === 'pending' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
            userBetStatus === 'won' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
            userBetStatus === 'cashed_out' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
            'bg-red-500/20 text-red-300 border border-red-500/30'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {userBetStatus === 'pending' && '✓ Bet placed! Waiting for game...'}
          {userBetStatus === 'won' && '✨ You won! Nice timing!'}
          {userBetStatus === 'cashed_out' && '💰 Cashed out successfully!'}
          {userBetStatus === 'lost' && '❌ You got busted! Try again.'}
        </motion.div>
      )}

      {/* Place bet button */}
      <motion.button
        onClick={handlePlaceBet}
        disabled={status !== 'waiting' || !inputValue || userBetStatus !== null}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        suppressHydrationWarning
        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-orange-500/50"
      >
        {status !== 'waiting' ? 'Game in progress...' : userBetStatus ? 'Bet placed!' : 'PLACE BET'}
      </motion.button>

      {/* Game status note */}
      <p className="text-xs text-slate-400 mt-3 text-center">
        {status === 'waiting' 
          ? (userBetStatus === 'pending' ? 'Bet placed! Click START GAME to begin.' : 'Bets accepted during waiting phase') 
          : 'No new bets allowed - game in progress'}
      </p>
    </motion.div>
  );
}
