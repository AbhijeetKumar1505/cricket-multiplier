import { NextResponse } from 'next/server';

// In-memory leaderboard (in production, use a database)
const leaderboard: Array<{
  id: string;
  username: string;
  bestMultiplier: number;
  totalWinnings: number;
  wins: number;
  timestamp: number;
}> = [
  {
    id: 'player_1',
    username: 'CricketKing',
    bestMultiplier: 156.7,
    totalWinnings: 45000,
    wins: 89,
    timestamp: Date.now(),
  },
  {
    id: 'player_2',
    username: 'BallMaster',
    bestMultiplier: 98.3,
    totalWinnings: 32500,
    wins: 72,
    timestamp: Date.now(),
  },
  {
    id: 'player_3',
    username: 'WicketSlayer',
    bestMultiplier: 87.5,
    totalWinnings: 28900,
    wins: 65,
    timestamp: Date.now(),
  },
  {
    id: 'player_4',
    username: 'StreetCricket',
    bestMultiplier: 76.2,
    totalWinnings: 24300,
    wins: 58,
    timestamp: Date.now(),
  },
  {
    id: 'player_5',
    username: 'MultiplierGod',
    bestMultiplier: 234.1,
    totalWinnings: 52000,
    wins: 94,
    timestamp: Date.now(),
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '10');

  const sorted = [...leaderboard]
    .sort((a, b) => b.totalWinnings - a.totalWinnings)
    .slice(0, limit);

  return NextResponse.json({
    leaderboard: sorted,
    total: leaderboard.length,
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { userId, username, bestMultiplier, totalWinnings, wins } = body;

  // Find or create player
  let player = leaderboard.find(p => p.id === userId);
  if (!player) {
    player = {
      id: userId,
      username: username || `Player ${userId.slice(-4)}`,
      bestMultiplier: bestMultiplier || 0,
      totalWinnings: totalWinnings || 0,
      wins: wins || 0,
      timestamp: Date.now(),
    };
    leaderboard.push(player);
  } else {
    player.bestMultiplier = Math.max(player.bestMultiplier, bestMultiplier);
    player.totalWinnings = totalWinnings;
    player.wins = wins;
    player.timestamp = Date.now();
  }

  return NextResponse.json({ success: true, player });
}
