/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameStatus {
  WAITING = 'WAITING',
  PLAYING = 'PLAYING',
  CRASHED = 'CRASHED',
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  balance: number;
  riskProfile?: 'SAFE' | 'MODERATE' | 'HIGH';
  totalBets: number;
  totalWins: number;
}

export interface Bet {
  uid: string;
  displayName: string;
  amount: number;
  multiplier?: number; // Cash out multiplier
  winAmount?: number;
  cashedOut: boolean;
  timestamp: number;
}

export interface GameRound {
  id: string;
  status: GameStatus;
  multiplier: number;
  crashPoint: number;
  startTime: number;
  endTime?: number;
  bets: Bet[];
  commentary: string[];
}

export interface ChatMessage {
  id: string;
  uid: string;
  displayName: string;
  text: string;
  timestamp: number;
  isAI?: boolean;
}
