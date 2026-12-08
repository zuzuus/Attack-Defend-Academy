# Attack & Defend Academy

An 8-bit cybersecurity awareness adventure game. Play as the **Red Team** (attacker, in a safe pretend training lab) or the **Blue Team** (defender) and learn to spot phishing, account takeovers, network threats and data leaks.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS and Lucide icons. No backend, no API keys — progress is saved in the browser's LocalStorage.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## How the game works

- 4 missions, unlocked one after another. Each has a different set of questions for Red and Blue Team.
- +20 XP per correct answer, +30 XP for finishing a mission, +20 XP bonus for a perfect score. 100 XP per level.
- Stars per mission: 3 = perfect, 2 = 60%+, 1 = completed.
- 5 badges to unlock (shown on the Results screen and the Mission Centre).

## Project structure

```
app/              Screens: home, missions, team-selection, gameplay, results
components/       Reusable UI: GameScreen (frame + HUD), GameButton, DialogueBox,
                  MissionCard, AchievementBadge, PixelSprite, CityBackground
data/             Content: missions, questions, achievements, pixel-art sprites
lib/progress.ts   Saved progress (LocalStorage), XP, levels, stars, badges
```

Pixel art is drawn in code from character grids in `data/sprites.ts` — no image files needed.

## Deploy to Vercel (free)

1. Push this folder to a GitHub repository.
2. Sign in at https://vercel.com with GitHub and click **Add New → Project**.
3. Import the repository. Vercel detects Next.js automatically:
   - Framework: **Next.js**
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: default
   - Install Command: `npm install`
   - No environment variables are needed.
4. Click **Deploy**. Every later push to the `main` branch redeploys automatically.
