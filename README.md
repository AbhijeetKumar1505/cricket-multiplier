# Cricket Crash 🏏💥

Cricket Crash is a high-stakes, realistic cricket-themed betting game. Instead of a traditional crash curve, players bet on the outcome of a **Cricket Over**. Each ball in the over can result in runs or a wicket, affecting your accumulated multiplier.

## 🚀 Features

- **Realistic Cricket Simulation**: Experience the tension of a 6-ball over with realistic probabilities for dots, singles, and boundaries.
- **Dynamic Multipliers**: Each run scored multiplies your current winnings. A **SIX** gives a massive **5.0x** boost!
- **Pressure & Risk Mechanics**: The game simulates real cricket psychology. Consecutive dot balls build pressure, increasing the wicket chance, while following up a big hit with another shot increases your risk.
- **Bowler Variety**: Face different types of bowlers—**Fast**, **Spin**, and **Swing**—each with unique delivery speeds and wicket probabilities.
- **Visual Feedback**: Watch the stumps fly on a wicket, or see the crowd flash when you hit a boundary.
- **Strategic Cash Out**: Accumulate your multiplier ball-by-ball and decide when to walk away before the next delivery.

## 🎮 How to Play

1. **Place Your Bet**: Before any ball in the over, enter your bet amount and click **"Place Bet"**.
2. **Bowl the Ball**: Click **"Bowl Ball"** to start the delivery.
3. **Watch the Result**:
   - **Runs (1, 2, 4, 6)**: Increases your accumulated multiplier (up to 5x for a Six!).
   - **Dot Ball (0)**: Results in a slight multiplier decay (0.95x), simulating building pressure.
   - **Wicket (W)**: The over ends immediately, and your current bet is lost.
4. **Cash Out**: Between balls, you can click **"Cash Out"** to lock in your winnings based on the current accumulated multiplier.
5. **Survive the Over**: If you reach the end of the 6-ball over without losing your wicket, you can start a new over with a fresh bowler.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15+](https://nextjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Context API

## 🧠 Game Logic & Probabilities

For a deep dive into the mathematical model, wicket chances, and multiplier logic, check out the [DOCS.md](./DOCS.md) file.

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
