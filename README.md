# Cricket Crash 🏏💥

Cricket Crash is a high-stakes, AI-driven crash game where players bet on a cricket ball's trajectory. The longer the ball stays in the air, the higher the multiplier grows. Cash out before the ball crashes to win!

## 🚀 Features

- **AI-Driven Gameplay**: The game's crash points and ball trajectories are dynamically adjusted by an AI that learns from your betting patterns and risk appetite.
- **Dynamic Ball Movement**: Experience three distinct path types—**Linear**, **Curved**, and **Erratic**—each triggered by your gameplay strategy.
- **Real-time Betting**: Place bets, watch the multiplier climb, and cash out in real-time.
- **Achievements System**: Unlock special badges as you play and reach new milestones.
- **Interactive Chat**: Connect with other players in the game lobby.
- **Provably Fair Simulation**: While the AI influences the "vibe" and difficulty, the core crash logic follows a consistent mathematical model.

## 🎮 How to Play

1. **Place Your Bet**: Before the round starts, enter your bet amount and click **"Place Bet"**.
2. **Watch the Multiplier**: As the cricket ball takes flight, the multiplier starts to climb from 1.00x.
3. **Cash Out**: Click **"Cash Out"** at any time to lock in your winnings. Your profit is your bet multiplied by the current multiplier.
4. **Don't Crash**: If the ball crashes before you cash out, you lose your bet!
5. **Learn the AI**: The game's AI will adapt to your strategy. If you're on a winning streak, it might get more aggressive!

## 🛠️ Tech Stack

- **Framework**: [Next.js 15+](https://nextjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Context API

## 🧠 Game Logic & AI

For a deep dive into how the AI learns from your playstyle and how the crash points are calculated, check out the [DOCS.md](./DOCS.md) file.

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd cricket-crash
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📄 License

This project is licensed under the MIT License.
