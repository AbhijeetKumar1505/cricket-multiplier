import { NextResponse } from 'next/server';

// Global game state - simulates a shared game across all players
let globalGameState = {
  roundId: `round_${Date.now()}`,
  status: 'waiting' as 'waiting' | 'running' | 'crashed',
  multiplier: 1.0,
  crashPoint: 0,
  startTime: Date.now(),
  players: new Map<string, {
    id: string;
    username: string;
    bet: number;
    status: 'pending' | 'won' | 'lost' | 'cashed_out';
    cashOutAt?: number;
  }>(),
  lastUpdated: Date.now(),
};

// Simulate game loop every 50ms
let gameLoopInterval: NodeJS.Timeout | null = null;

function startGameLoop() {
  if (gameLoopInterval) return;

  gameLoopInterval = setInterval(() => {
    // Waiting phase - 3 seconds
    if (globalGameState.status === 'waiting' && Date.now() - globalGameState.lastUpdated > 3000) {
      globalGameState.status = 'running';
      globalGameState.crashPoint = generateCrashPoint();
      globalGameState.startTime = Date.now();
      globalGameState.multiplier = 1.0;
    }

    // Running phase
    if (globalGameState.status === 'running') {
      const elapsed = Date.now() - globalGameState.startTime;
      const duration = 5000 + Math.random() * 10000;
      const progress = elapsed / duration;

      if (progress >= 1) {
        // Crash!
        globalGameState.status = 'crashed';
        globalGameState.multiplier = globalGameState.crashPoint;
        globalGameState.lastUpdated = Date.now();

        // Determine winners/losers
        globalGameState.players.forEach(player => {
          if (player.status === 'pending') {
            player.status = 'lost';
          }
        });

        // Reset after 4 seconds
        setTimeout(() => {
          globalGameState.roundId = `round_${Date.now()}`;
          globalGameState.status = 'waiting';
          globalGameState.multiplier = 1.0;
          globalGameState.crashPoint = 0;
          globalGameState.players.clear();
          globalGameState.lastUpdated = Date.now();
        }, 4000);
      } else {
        globalGameState.multiplier = 1 + progress * (globalGameState.crashPoint - 1);
        globalGameState.lastUpdated = Date.now();
      }
    }
  }, 50);
}

function generateCrashPoint(): number {
  const rand = Math.random();
  let crash: number;

  if (rand < 0.05) {
    crash = 1 + Math.random() * 0.1;
  } else if (rand < 0.3) {
    crash = 1.1 + Math.random() * 1.9;
  } else if (rand < 0.65) {
    crash = 3 + Math.random() * 7;
  } else if (rand < 0.9) {
    crash = 10 + Math.random() * 30;
  } else {
    crash = 40 + Math.random() * 60;
  }

  return parseFloat(crash.toFixed(2));
}

// Start game loop on first request
startGameLoop();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  return NextResponse.json({
    roundId: globalGameState.roundId,
    status: globalGameState.status,
    multiplier: parseFloat(globalGameState.multiplier.toFixed(2)),
    crashPoint: globalGameState.crashPoint,
    playersCount: globalGameState.players.size,
    userStatus: userId ? globalGameState.players.get(userId) : null,
    timestamp: globalGameState.lastUpdated,
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { userId, action, amount } = body;

  if (action === 'placeBet') {
    if (globalGameState.status === 'waiting') {
      globalGameState.players.set(userId, {
        id: userId,
        username: `Player ${userId.slice(-4)}`,
        bet: amount,
        status: 'pending',
      });
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ success: false, error: 'Betting window closed' }, { status: 400 });
  }

  if (action === 'cashOut') {
    const player = globalGameState.players.get(userId);
    if (player && player.status === 'pending' && globalGameState.status === 'running') {
      player.status = 'cashed_out';
      player.cashOutAt = globalGameState.multiplier;
      return NextResponse.json({ success: true, winnings: Math.floor(player.bet * globalGameState.multiplier) });
    }
    return NextResponse.json({ success: false, error: 'Cannot cash out now' }, { status: 400 });
  }

  return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
}
