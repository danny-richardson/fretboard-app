# Fretboard

AI-powered guitar learning app. Phase 1 — iOS prototype.

## Prerequisites

- Node 20+ (`node --version`)
- pnpm (`npm install -g pnpm`)
- Expo Go on your iPhone (free, App Store)
- Xcode (for iOS simulator)

## Service Account Setup (do this first)

### 1. Supabase
1. Create project at supabase.com (free tier)
2. Go to **Settings → API** → copy `URL`, `anon key`, `service_role key`
3. Go to **Settings → Database** → copy connection string (Transaction mode, port 5432)
4. Enable Auth → Email provider (already on by default)

### 2. Spotify Developer
1. Create app at developer.spotify.com
2. Add redirect URI: `fretboard://auth/spotify-callback`
3. Copy `Client ID` and `Client Secret`
4. **IMPORTANT**: Submit a quota extension request for `audio-features` endpoint immediately
   - Explain: "We use BPM, key, and mode to provide music theory education context to guitar learners"
   - Takes 1–2 weeks. The app works without it (AI estimates from song title).

### 3. Anthropic
You already have this. Get the key from console.anthropic.com.

## Local Setup

```bash
# Install dependencies
pnpm install

# Set up API env
cp services/api/.env.example services/api/.env
# Fill in: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY,
#          SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, DATABASE_URL

# Set up mobile env
cp apps/mobile/.env.example apps/mobile/.env
# Fill in: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY

# Run DB migrations
pnpm db:push

# Seed chord library (30 chords)
pnpm db:seed

# Start API server (leave running)
pnpm dev:api

# Start Expo (in a new terminal)
pnpm dev:mobile
```

## Running on your iPhone

1. Install **Expo Go** from the App Store
2. Run `pnpm dev:mobile`
3. Scan the QR code with your iPhone camera (or Expo Go app on Android)
4. The app loads on your device!

> Note: Expo Go has some limitations with native modules. Everything in Phase 1
> works except deep-link OAuth (Spotify). For Spotify OAuth testing, use the simulator.

## Running on iOS Simulator

```bash
pnpm dev:mobile
# Press 'i' to open in iOS simulator (requires Xcode)
```

## Project Structure

```
fretboard/
├── apps/mobile/          # Expo React Native app
│   ├── app/              # Expo Router screens
│   │   ├── (tabs)/       # library, chords, metronome, progress
│   │   ├── auth/         # Sign in / sign up
│   │   └── song/[id].tsx # Song detail with DNA
│   ├── components/chord/ # SVG chord diagrams
│   ├── hooks/            # useMetronome
│   └── lib/              # supabase.ts, api.ts
├── packages/db/          # Drizzle schema + seed data
├── packages/types/       # Shared TypeScript types
└── services/api/         # Hono backend
    └── src/
        ├── routes/       # songs, library, chords, users, spotify
        ├── lib/          # anthropic.ts, spotify.ts
        └── middleware/   # auth.ts
```

## Supabase Row Level Security

After running migrations, add these RLS policies in Supabase Dashboard → Table Editor → Policies:

**user_songs table:**
```sql
-- Users can only see their own songs
CREATE POLICY "own songs" ON user_songs FOR ALL USING (auth.uid() = user_id);
```

**practice_sessions table:**
```sql
CREATE POLICY "own sessions" ON practice_sessions FOR ALL USING (auth.uid() = user_id);
```

**songs table (shared global catalog):**
```sql
CREATE POLICY "anyone can read songs" ON songs FOR SELECT USING (true);
CREATE POLICY "authenticated can insert" ON songs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

**chords table:**
```sql
CREATE POLICY "anyone can read chords" ON chords FOR SELECT USING (true);
```

**users table:**
```sql
CREATE POLICY "own profile" ON users FOR ALL USING (auth.uid() = id);
```

## Available Scripts

| Command | What it does |
|---------|-------------|
| `pnpm dev:api` | Start Hono backend on :3001 |
| `pnpm dev:mobile` | Start Expo dev server |
| `pnpm db:push` | Push schema to Supabase (dev only) |
| `pnpm db:generate` | Generate migration files |
| `pnpm db:seed` | Seed 30 essential chords |
| `pnpm db:studio` | Open Drizzle Studio (DB GUI) |

## Phase 2 (next)

- Tab URL extraction + manual paste
- Expand & Evolve AI challenges
- Full badge system
- Weekly AI insight
