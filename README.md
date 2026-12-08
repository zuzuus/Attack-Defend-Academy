# Attack & Defend Academy

An 8-bit cybersecurity awareness adventure game. Play as the **Red Team** (attacker, in a safe pretend training lab) or the **Blue Team** (defender) and learn to spot phishing, account takeovers, network threats and data leaks.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS and Lucide icons, with a REST API backed by Supabase (PostgreSQL + Auth). Guests can play straight away with progress saved in the browser; logged-in players have every finished mission saved to their account, and teachers get a class dashboard.

## Run it locally

1. Create `.env.local` in the project root (it is git-ignored):

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

2. In Supabase → SQL Editor, run the files in `supabase/migrations/` in order: `001_accounts_and_progress.sql`, `002_leaderboard.sql`, then `003_classes.sql` (all safe to re-run).
3. In Supabase → Authentication → URL Configuration, add `http://localhost:3000/**` (and your Vercel URL) to **Redirect URLs**.
4. Start the app:

   ```bash
   npm install
   npm run dev
   ```

Open http://localhost:3000.

## REST API

Every endpoint answers `{ "success": true, "data": … }` or `{ "success": false, "error": "…" }`.
Signed-in requests use the Supabase session cookie; Row Level Security limits each query to the player's own rows (teachers can read all).

| Method | Path | Who | What it does |
|---|---|---|---|
| GET | `/api/missions` | anyone | List the missions |
| GET | `/api/profile` | signed in | The player's profile |
| PATCH | `/api/profile` | signed in | Change display name. Body: `{ "displayName": "Ada" }` |
| GET | `/api/progress` | signed in | Summary, best result per mission, last 20 runs |
| POST | `/api/progress` | signed in | Save a finished mission. Body: `{ "missionId", "team", "correct", "total" }`. Stars and XP are calculated on the server. |
| GET | `/api/teacher/students?classId=` | teachers | Every student's level, XP, missions, average score (optionally one class) |
| GET | `/api/teacher/students/:id` | teachers | One student's best score per mission and team, and recent runs |
| GET | `/api/leaderboard?limit=10` | signed in | Top players by XP (names and XP only; limit 1–50) |
| GET | `/api/classes` | signed in | Classes you joined; for teachers, also classes you own with join codes |
| POST | `/api/classes` | teachers | Create a class with a random 6-character join code. Body: `{ "name" }` |
| DELETE | `/api/classes/:id` | class owner | Delete a class (students and their progress are kept) |
| POST | `/api/classes/join` | signed in | Join a class. Body: `{ "code": "ABC234" }` |
| DELETE | `/api/classes/:id/membership` | signed in | Leave a class |

Status codes: `200`/`201` success · `400` invalid input · `401` not signed in · `403` not a teacher · `404` not found · `500` server error.

To make an account a teacher, run in the SQL Editor:

```sql
update public.profiles set role = 'teacher'
where id = (select id from auth.users where email = 'teacher@example.com');
```

## How the game works

- 4 missions, unlocked one after another. Each has a different set of questions for Red and Blue Team.
- +20 XP per correct answer, +30 XP for finishing a mission, +20 XP bonus for a perfect score. 100 XP per level.
- Stars per mission: 3 = perfect, 2 = 60%+, 1 = completed.
- 5 badges to unlock (shown on the Results screen and the Mission Centre).

## Project structure

```
app/                    Screens: home, missions, team-selection, gameplay, results,
                        login, register, forgot/reset password, profile, leaderboard, teacher
app/api/                REST API route handlers
app/auth/callback/      Handles links in Supabase emails (confirm, reset)
components/             Reusable UI: GameScreen (frame + HUD), GameButton, DialogueBox,
                        MissionCard, AchievementBadge, PixelSprite, CityBackground, AuthForm
data/                   Content: missions, questions, achievements, pixel-art sprites
lib/progress.ts         Local progress (LocalStorage), merged with the account when signed in
lib/scoring.ts          XP, level and star rules shared by browser and server
lib/api.ts              API response helpers and session lookup
lib/supabase/           Supabase clients (browser, server) and useAuthUser hook
proxy.ts                Refreshes the session; sends signed-out visitors to /login
supabase/migrations/    Database schema, RLS policies and privileges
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
   - Environment variables: add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Click **Deploy**. Every later push to the `main` branch redeploys automatically.
