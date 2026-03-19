# Cricket Crash: Technical Documentation 🏏📖

Welcome to the technical deep-dive of **Cricket Crash**. This document explains the architecture, game mechanics, and the AI-driven systems that power the game.

---

## 🏗️ Architecture Overview

Cricket Crash is built using a modern full-stack React architecture:

- **Framework**: Next.js 15 (App Router)
- **State Management**: React Context API (`GameContext`)
- **Animations**: Framer Motion
- **Styling**: Tailwind CSS
- **Sound Engine**: Custom Web Audio API wrapper

---

## 🧠 The AI Learning Engine

The core of Cricket Crash is its **Dynamic Difficulty Adjustment (DDA)** system, which uses a heuristic-based AI to learn from player behavior.

### 1. User Strategy Tracking
The game maintains a `userStrategy` object for each player, tracking:
- `avgCashOut`: The historical average multiplier where the player cashes out.
- `totalRounds`: Total number of rounds played.
- `consecutiveWins`: Current winning streak.
- `riskAppetite`: A value (0-1) derived from bet sizes relative to balance and cash-out points.
- `lastBetChange`: Tracks if the player is increasing or decreasing their stakes.

### 2. Crash Point Generation (`generateCrashPoint`)
The crash point is generated at the start of each round. While it uses `Math.random()`, the **distribution** is shifted by a `learningFactor`:

```typescript
const difficultyFactor = (winRate > 0.6 ? 0.6 : 1.2) - streakFactor - betChangeFactor + riskFactor;
const learningFactor = Math.max(0.1, (avgCashOut / 2) * baitFactor * difficultyFactor);
const rand = Math.random() * learningFactor;
```

**How the AI influences the game:**
- **Winning Streaks**: If you win too much, the `difficultyFactor` drops, making `rand` smaller and increasing the probability of an early crash.
- **Baiting**: If you always cash out early (e.g., at 1.2x), the `baitFactor` increases the `learningFactor`, making high multipliers more likely to encourage you to stay in longer.
- **Nerve Test**: Increasing your bet size triggers a `betChangeFactor` that slightly increases the chance of an early crash.

---

## 🎨 Visual Engine & Pathing

The visual representation of the cricket ball is not just a simple line; it's a dynamic path influenced by the AI.

### 1. Path Types
The `GameArena` component chooses a `pathType` based on your `avgCashOut`:
- **Linear**: Simple straight line (Conservative players).
- **Curved**: A smooth arc that intensifies over time (Moderate risk-takers).
- **Erratic**: High-frequency jitter and sudden shifts (High-risk/High-streak players).

### 2. Milestone Generation
Milestones (1x, 2x, 5x, etc.) are placed in a "constellation" around the center. Their positions are calculated using polar coordinates with AI-driven offsets:
```typescript
const distance = 40 + (i * 45) + (Math.random() * 20);
const offsetAngle = pathType === 'erratic' ? (Math.random() - 0.5) * 1.2 : ...;
```

---

## 🔄 The Game Loop

The game runs on a 50ms interval loop. The multiplier growth is **exponential**, following this formula:

$$Multiplier = 1.06^{\frac{elapsed}{100}}$$

This ensures that as the multiplier grows, the speed of growth increases, heightening the tension and making the decision to cash out more difficult.

---

## 🔊 Sound & Feedback

The game uses a `playSound` utility to trigger audio cues at critical moments:
- `bet`: When a bet is placed.
- `multiplier`: When a major milestone (2x, 5x, etc.) is reached.
- `cashout`: When a player successfully cashes out.
- `crash`: When the round ends.

---

## 🛡️ Provably Fair Simulation

While the AI adjusts the *vibe* and *difficulty*, the game remains a simulation of probability. In a production environment, the `crashPoint` would be derived from a hashed seed provided by the server to ensure the game cannot be manipulated mid-round.

---

*For more information on the game's features, see the [README.md](./README.md).*
