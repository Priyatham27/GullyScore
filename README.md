# GullyScore 🏏 — Street Cricket, Scored Right

GullyScore is a premium, modern, and lightweight street cricket live-scoring web application. Tailored for cricket enthusiasts who play on the streets, colony grounds, or local parks, it simplifies cricket scoring while keeping all the critical details intact. 

Built with a clean and vibrant **White & Red design system** (light theme), GullyScore offers an intuitive, distraction-free scoring flow.

---

## ✨ Key Features

### 👤 Quick Skipper Sign-In
- No complicated logins. Register instantly with your **Name** and **Phone Number** to start scoring.

### 🏟️ Step-by-Step Match Setup
- **Location Tracker**: Record where the match is being played.
- **Dynamic Overs Configuration**: Choose standard presets (2, 5, 6, 10, 20 overs) or type in any custom number of overs.
- **Team Setup & Ability Tags**:
  - Add up to 11 players per team.
  - Assign roles: **Captain (C)**, **Vice-Captain (VC)**, and **Wicket-keeper (WK)** (wicket-keepers are automatically restricted from bowling!).
  - Tag player styles: Right-Handed Batter (RHB), Left-Handed Batter (LHB), Fast Bowler (⚡ Fast), and Spin Bowler (🔄 Spin).

### 🪙 Digital Coin Toss
- Flip the coin with a realistic, interactive tapping animation. Select who bats or bowls first after winning.

### 📋 Custom Ground Rules & Instructions
- Toggle standard gully cricket rules:
  - **Free Hit after No Ball** (optional)
  - **No LBW** (always applicable for street games)
  - **Retired Hurt** allowed
  - **No Boundary off No Ball** (penalty 1 run only, hits do not count as boundaries)
  - **One Hand One Bounce catch** is OUT
  - **Underarm Bowling** only
- Add custom text instructions for specific local ground rules (e.g. *"hitting neighbor's windows is out"*).

### ⚡ Live Interactive Scoring Pad
- **Real-Time Batter Stats**: Displays striker and non-striker scores, balls faced, 4s, 6s, and Strike Rate.
- **Real-Time Bowler Stats**: Shows active bowler's wickets, runs, overs, maidens, and economy rate.
- **Easy Strike Rotation**: Automatically rotates batsman strike on odd runs or when the over completes.
- **Manual Bowler Changes**: Click on the bowler's name at any point to manually change the bowler.
- **Automated Over-End & Wicket Selectors**: The app automatically prompts you to choose the next bowler at the end of each over (preventing consecutive overs from the same bowler) or choose the next batter when a wicket falls.
- **No-Ball Modals**: Custom inputs to record runs scored off the bat on a No Ball (e.g., `Nb + 4` or `Nb + 6`).
- **Undo Button**: Instantly revert any scoring errors delivery-by-delivery.

### 📊 Comprehensive Scorecards
- Check detailed batting cards (Runs, Balls, 4s, 6s, Strike Rate, Out/Not-Out status) for both teams.
- Check detailed bowling cards (Overs, total Balls Bowled, Maidens, Runs conceded, Wickets taken, Economy Rate) for both teams.
- View detailed ball-by-ball history logs and rule checklists.
- Save matches locally to look up your history anytime.

---

## 🛠️ Technology Stack

- **Core**: React 19, JavaScript (ES6+), Vite (HMR-enabled fast compiler)
- **Styling**: Pure CSS3 variables with Inter and Space Grotesk Google Fonts, responsive layouts for mobile and desktop screens.
- **Icons**: Lucide React
- **Build & Dev Tooling**: Vite 8, ESLint

---

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (v18 or higher is recommended).

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Priyatham27/GullyScore.git
   cd GullyScore
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173` (or the port shown in your terminal).

4. **Build for Production**:
   ```bash
   npm run build
   ```
   This generates the optimized static files inside the `dist/` directory, ready to be hosted on Netlify, Vercel, Firebase Hosting, or GitHub Pages.

---

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.
