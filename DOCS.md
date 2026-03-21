# Cricket Crash: Technical Documentation 🏏📖

Welcome to the technical deep-dive of **Cricket Crash**. This document explains the architecture, game mechanics, and the probability models that power the game.

---

## 🏗️ Architecture Overview

Cricket Crash is built using a modern full-stack React architecture:

- **Framework**: Next.js 15 (App Router)
- **State Management**: React Context API (`GameContext`)
- **Animations**: Framer Motion
- **Styling**: Tailwind CSS
- **Sound Engine**: Custom Web Audio API wrapper

---

## 🧠 Probability & Game Mechanics

The core of Cricket Crash is a dynamic probability model that simulates the ebb and flow of a cricket over.

### 1. Wicket Probability Model
The chance of a wicket (the "crash") is not static. It adapts based on the current state of the over:

- **Base Wicket Chance**: 15% per ball.
- **Pressure Factor**: If the batsman plays 2 or more consecutive dot balls (0 runs), the wicket chance increases by **+5%**.
- **Risk Factor**: Following a big hit (4 or 6 runs), the batsman takes more risk to keep the momentum, increasing the wicket chance by **+8%** on the next ball.
- **Bowler Type**:
  - **Fast**: Standard speed, base stats.
  - **Swing**: Moderate speed, base stats.
  - **Spin**: Slower delivery, but carries a **+3%** higher wicket chance due to trickery.

The total wicket chance is capped at **35%** to ensure the game remains playable while maintaining a house edge.

### 2. Run Distribution
If a wicket does not occur, the run result is calculated using the following distribution:
- **Dot Ball (0)**: 30%
- **Single (1)**: 40%
- **Double (2)**: 15%
- **Four (4)**: 10%
- **Six (6)**: 5%

---

## 🔄 Multiplier Logic

The game uses an **Accumulated Multiplier** system. Each ball's result applies a multiplier to your current progress:

| Result | Multiplier Effect | Description |
|--------|-------------------|-------------|
| **6**  | **5.0x**          | Maximum reward for the highest risk. |
| **4**  | **3.0x**          | Significant boost for a boundary. |
| **2**  | **1.6x**          | Solid progress. |
| **1**  | **1.2x**          | Steady accumulation. |
| **0**  | **0.95x**         | **Decay**: Simulates pressure building. |
| **W**  | **0.0x**          | **Crash**: All current bets are lost. |

**Example Calculation**:
1. Start with 1.0x.
2. Hit a **4**: $1.0 \times 3.0 = 3.0x$
3. Hit a **1**: $3.0 \times 1.2 = 3.6x$
4. Play a **Dot**: $3.6 \times 0.95 = 3.42x$
5. Cash out at **3.42x**.

---

## 🎨 Visual Engine

The game uses **Framer Motion** for a high-fidelity experience:
- **Stump Physics**: Stumps are animated to fly and rotate when a wicket occurs.
- **Crowd Flash**: A white overlay flashes on boundaries to simulate camera flashes and crowd excitement.
- **Dynamic Ball Speed**: The delivery speed of the ball changes based on the `bowlerType` (Fast is quickest, Spin is slowest).

---

## 🔊 Sound & Feedback

The game uses a `playSound` utility to trigger audio cues at critical moments:
- `bet`: When a bet is placed.
- `multiplier`: When runs are scored.
- `cashout`: When a player successfully cashes out.
- `crash`: When a wicket falls.

---

## 🛡️ Provably Fair Simulation

The game logic is entirely state-driven within the `GameContext`. In a production environment, the random seeds for each delivery would be generated server-side and hashed to ensure the results cannot be predicted or manipulated.

---

*For more information on the game's features, see the [README.md](./README.md).*
