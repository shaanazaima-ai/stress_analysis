# NeuroSync — AI-Powered Stress Level Predictor Dashboard

A premium, production-quality SaaS dashboard built with React + Vite, featuring full Dark/Light mode, animated charts, glassmorphism UI, and a live stress-score predictor.

---

## ⚡ Quick Start (3 steps)

```bash
# 1 — Enter the project folder
cd neurosync-final

# 2 — Install all dependencies
npm install

# 3 — Start the dev server
npm run dev
```

Then open **http://localhost:5173** in your browser.

> **Shortcut (Unix/macOS):** `chmod +x setup.sh && ./setup.sh`

---

## 📁 Project Structure

```
neurosync-final/
├── index.html                     ← Google Fonts + root mount
├── vite.config.js                 ← Vite + React plugin
├── tailwind.config.js             ← darkMode:'class', custom fonts
├── postcss.config.js
├── package.json
├── setup.sh                       ← one-command setup
└── src/
    ├── main.jsx                   ← ReactDOM root
    ├── App.jsx                    ← ThemeProvider wrapper
    ├── index.css                  ← CSS vars + slider overrides
    ├── context/
    │   └── ThemeContext.jsx       ← isDark state + localStorage
    ├── services/
    │   └── api.js                 ← Axios → POST /predict
    ├── components/
    │   ├── ThemeToggle.jsx        ← animated sun/moon button
    │   ├── InputForm.jsx          ← glassmorphism form + sliders
    │   ├── StressCard.jsx         ← animated radial ring + count-up
    │   ├── Suggestions.jsx        ← staggered recommendation cards
    │   └── Charts.jsx             ← Recharts Bar + Radar
    └── pages/
        └── Dashboard.jsx          ← full layout + API logic
```

---

## 🔌 API Integration

**Endpoint:** `POST http://127.0.0.1:8099/predict`

**Request body:**
```json
{
  "age": 28,
  "gender": "male",
  "sleep_quality": 6,
  "physical_activity": 5,
  "work_hours": 8,
  "social_support": 6,
  "caffeine_intake": 3,
  "heart_rate": 5
}
```

**Expected response:**
```json
{
  "stress_score": 6.4,
  "category": "Moderate Stress",
  "suggestions": [
    "Practice deep breathing exercises...",
    "Prioritise 7–9 hours of sleep...",
    "..."
  ]
}
```

> **Demo Mode:** If the API is unreachable, the app automatically falls back to a local weighted score engine and shows an amber ⚠ banner. No crashes, no blank screens.

---

## 🎨 Theme System

| Token       | Light        | Dark         |
|-------------|--------------|--------------|
| `--bg`      | `#f0f4ff`    | `#070b14`    |
| `--card`    | `#ffffff`    | `#0f1829`    |
| `--surface` | `#f1f5f9`    | `#1a2540`    |
| `--text`    | `#0f172a`    | `#e8edf8`    |
| `--muted`   | `#64748b`    | `#8899b4`    |
| `--border`  | `#e2e8f0`    | `#1e3055`    |

- Strategy: Tailwind `darkMode: 'class'`
- Persisted: `localStorage` key `neurosync-theme`
- Zero hardcoded colours — every component reads from CSS variables

---

## 🛠 Tech Stack

| Library          | Version  | Role                        |
|------------------|----------|-----------------------------|
| React            | 18.2     | UI framework                |
| Vite             | 5.x      | Build tool / dev server     |
| Tailwind CSS     | 3.4      | Utility-first styling       |
| Framer Motion    | 11.x     | All animations              |
| Recharts         | 2.12     | Bar + Radar charts          |
| Axios            | 1.6      | HTTP API client             |
| lucide-react     | 0.363    | Icon system                 |

---

## ✨ Feature Highlights

- **Glassmorphism cards** with adaptive blur/opacity per theme
- **Live slider fill** — track colour follows thumb in real-time
- **SVG radial progress ring** with drop-shadow glow
- **Count-up animation** on stress score (ease-out quartic)
- **Colour-adaptive score** — 🟢 Low / 🟡 Moderate / 🔴 High
- **Staggered suggestion cards** with gradient left-border accents
- **Icon matching** — suggestion cards auto-select relevant icons
- **Bar + Radar charts** — theme-aware axis/grid colours
- **Shimmer CTA button** — continuous CSS shimmer on submit
- **Smooth scroll** to results after form submit
- **Noise texture + mesh gradient** background for depth
- **Responsive grid** — 1-col mobile → 2-col desktop when result shows

---

## 📦 Build for Production

```bash
npm run build     # outputs to /dist
npm run preview   # serve the production build locally
```
