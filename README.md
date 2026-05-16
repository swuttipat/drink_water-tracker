# 💧 Water Tracker PWA

A mobile-first Progressive Web App to track your daily water intake.  
Install it on your iPhone home screen — no App Store needed.

---

## Deploy to Vercel (recommended — free, 3 minutes)

### Step 1 — Push to GitHub

1. Create a free account at github.com
2. Click **New repository**, name it `water-tracker`, click **Create**
3. On your computer, open Terminal and run:

```bash
cd water-tracker
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/water-tracker.git
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to **vercel.com** and sign in with GitHub
2. Click **Add New → Project**
3. Select your `water-tracker` repository
4. Click **Deploy** (no settings to change — Vercel auto-detects Vite)
5. In ~1 minute you'll get a URL like: `https://water-tracker-abc.vercel.app`

---

## Install on iPhone

1. Open your Vercel URL in **Safari** (must be Safari, not Chrome)
2. Tap the **Share button** (box with arrow at the bottom of the screen)
3. Scroll down and tap **"Add to Home Screen"**
4. Name it **Water** → tap **Add**

The app now appears on your home screen and opens fullscreen like a native app. ✅

---

## Run locally (optional)

```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

---

## Build for production

```bash
npm run build
```

The `dist/` folder can also be dragged onto **netlify.com/drop** for instant hosting.

---

## Features

- ✅ Daily water counter with animated progress ring
- ✅ Quick-add buttons (100 / 200 / 250 / 500 ml)
- ✅ Custom amount input
- ✅ 14-day history with bar chart
- ✅ 7-day average & goal streak
- ✅ Data saved locally on your device (localStorage)
- ✅ Works offline (service worker)
- ✅ Installs on iPhone home screen as PWA
- ✅ Respects iPhone notch / Dynamic Island safe areas
