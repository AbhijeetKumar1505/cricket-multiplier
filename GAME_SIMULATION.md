# Cricket Crash: Game Simulation Documentation

This document outlines the technical implementation and current state of the game simulation in **Cricket Crash**.

## 1. Game Loop & State Machine
The game operates on a state-driven architecture managed by `GameContext.tsx`. The simulation progresses through the following states:

- **`waiting`**: The initial state where players can place bets.
- **`bowling`**: The bowler releases the ball. Duration varies by bowler type (Fast: 0.5s, Swing: 0.7s, Spin: 1.0s).
- **`hitting`**: The ball reaches the batsman. A bat swing animation is triggered.
- **`result`**: The outcome of the ball is determined and visual/audio feedback is provided.
- **`wicket`**: Triggered if the batsman is out. The over ends immediately.
- **`over_ended`**: Triggered after 6 balls or a wicket.

## 2. Physics & Visual Simulation
The visual experience is powered by **Framer Motion** in `GameArena.tsx`, simulating a 3D environment within a 2D plane.

### Ball Trajectory
- **The Pitch:** The ball follows a parabolic path. It bounces exactly halfway down the pitch (y=0).
- **Bounce Effects:** At the point of impact, a **Pitch Mark** and a **Dust Cloud** (white blur) are generated for 0.4s.
- **Hitting Arcs:** 
  - **Sixes:** The ball scales up to 2.5x and moves high (z-axis simulation) towards the boundary.
  - **Fours:** A flatter, faster trajectory towards the field edges.
  - **Wickets:** The ball hits the stumps, and the stumps fly off with randomized rotations.

### 3D Depth Cues
- **Dynamic Shadow:** A semi-transparent shadow follows the ball's x/y position on the pitch, scaling and fading based on the ball's simulated height (z-axis).
- **Z-Axis Scaling:** The ball grows as it approaches the "camera" (batsman end) and shrinks as it moves away.

## 3. Audio Synthesis Engine
Instead of static samples, the game uses the **Web Audio API** (`lib/sounds.ts`) to synthesize sounds in real-time:

- **Wood-on-Wood (Hits):** High-frequency square waves with rapid exponential decay simulate the "crack" of a cricket bat.
- **Crowd Atmosphere:** Filtered white noise generates crowd cheers (high-pass for excitement, low-pass for groans).
- **Wicket Crash:** A combination of low-frequency triangle waves (thud) and white noise (shattering stumps).

## 4. Result Logic & Probabilities
Outcomes are not purely random; they are influenced by the match context:

- **Bowler Types:** 
  - **Fast:** Lower reaction time for the batsman.
  - **Spin:** Slightly higher wicket chance (+3%).
- **Contextual Pressure:**
  - **Pressure:** Wicket chance increases by 5% after two consecutive dot balls.
  - **Risk:** Wicket chance increases by 8% immediately after a boundary (simulating the batsman "going for another one").
- **Multiplier Logic:**
  - **Dot Ball (0):** 0.95x (Slight decay to maintain house edge).
  - **Single (1):** 1.20x
  - **Double (2):** 1.60x
  - **Four (4):** 3.00x
  - **Six (6):** 5.00x

## 5. Betting Mechanics
- **Accumulation:** Multipliers are multiplicative within an over. A 4 followed by a 6 results in a 15x multiplier (3.0 * 5.0).
- **Cash Out:** Players can exit the over at any time between balls to secure their current winnings.
- **Wicket:** If a wicket falls, the accumulated multiplier drops to 0, and the bet is lost.

---
*Last Updated: March 21, 2026*
