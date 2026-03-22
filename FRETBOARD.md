# Fretboard — Project Specification

AI-powered guitar learning app that teaches music theory through the songs you already love.

---

## Table of Contents

1. [Product Vision](#1-product-vision)  
2. [Tech Stack](#2-tech-stack)  
3. [Project Structure](#3-project-structure)  
4. [Core Features](#4-core-features)  
5. [Data Models](#5-data-models)  
6. [API Design](#6-api-design)  
7. [Spotify Integration](#7-spotify-integration)  
8. [Tab Ingestion Strategy](#8-tab-ingestion-strategy)  
9. [AI Layer](#9-ai-layer)  
10. [Gamification System](#10-gamification-system)  
11. [External Services & Env Vars](#11-external-services--env-vars)  
12. [Infrastructure & Costs](#12-infrastructure--costs)  
13. [Development Phases](#13-development-phases)  
14. [Key Decisions & Trade-offs](#14-key-decisions--trade-offs)

---

## 1\. Product Vision

Fretboard is a mobile-first guitar learning OS that inverts the typical theory-first approach. Instead of teaching scales and chord theory in isolation, every concept is surfaced *through a song the user is already learning*. The user's musical taste becomes their curriculum.

### Core User Journey

User searches Spotify → Adds song to library → Views Song DNA (AI-generated theory analysis)

→ Practices sections with tabs → Completes AI-generated Expand challenges

→ Earns XP / unlocks roadmap recommendations → Discovers next song

### The Four Pillars

| Pillar | Description |
| :---- | :---- |
| **A — Learn** | Tab view with section-by-section practice, BPM control, status tracking |
| **B — Understand** | Song DNA: key, mode, structure, chord functions, why it works |
| **C — Connect** | Sonic fingerprints, artist context, cross-song pattern recognition |
| **D — Expand** | AI-generated challenges: key shifts, looper layers, solo construction, reharmonization |

---

## 2\. Tech Stack

### Frontend — React Native (Expo)

- **Framework**: Expo SDK (latest stable) with Expo Router for file-based navigation  
- **Language**: TypeScript throughout  
- **State Management**: Zustand for local UI state; React Query (TanStack Query) for server state  
- **Styling**: NativeWind (Tailwind for React Native) — utility-first, consistent with web conventions  
- **Animations**: Reanimated 3 \+ Gesture Handler  
- **SVG / Chord Diagrams**: `react-native-svg`  
- **Audio**: `expo-av` for metronome tick playback  
- **Storage**: AsyncStorage for lightweight local persistence (streaks, preferences)

### Backend — Node.js / Hono

- **Runtime**: Node 20+ on Railway or Fly.io  
- **Framework**: Hono (lightweight, edge-ready, excellent TypeScript support)  
- **ORM**: Drizzle ORM with PostgreSQL  
- **Auth**: Supabase Auth (handles Spotify OAuth flow \+ JWT)  
- **Queue**: BullMQ \+ Redis for async AI generation jobs (Song DNA, roadmap recs)  
- **Caching**: Redis (Upstash) for AI response caching keyed by Spotify Track ID

### Database — Supabase (PostgreSQL)

- Managed Postgres with row-level security  
- Realtime subscriptions for future social/collaborative features  
- Supabase Storage for any user-uploaded media

### AI

- **Primary Model**: Claude claude-sonnet-4-20250514 via Anthropic SDK  
- **Usage**: Song DNA generation, Expand challenge creation, weekly insights, roadmap recommendations  
- **Strategy**: Generate once per song → cache in Redis \+ persist to DB. Never regenerate unless user requests refresh.

---

## 3\. Project Structure

fretboard/

├── apps/

│   ├── mobile/                     \# Expo React Native app

│   │   ├── app/                    \# Expo Router screens

│   │   │   ├── (tabs)/

│   │   │   │   ├── library.tsx     \# Song library

│   │   │   │   ├── roadmap.tsx     \# AI recommendations

│   │   │   │   ├── chords.tsx      \# Chord lab

│   │   │   │   ├── metronome.tsx

│   │   │   │   └── progress.tsx

│   │   │   ├── song/

│   │   │   │   ├── \[id\].tsx        \# Song detail (tabs, DNA, expand)

│   │   │   │   └── \[id\]/

│   │   │   │       ├── tabs.tsx

│   │   │   │       ├── dna.tsx

│   │   │   │       └── expand.tsx

│   │   │   ├── auth/

│   │   │   │   ├── login.tsx

│   │   │   │   └── spotify-callback.tsx

│   │   │   └── \_layout.tsx

│   │   ├── components/

│   │   │   ├── chord/

│   │   │   │   ├── ChordDiagram.tsx

│   │   │   │   ├── ChordGrid.tsx

│   │   │   │   └── FretboardNeck.tsx

│   │   │   ├── song/

│   │   │   │   ├── SongCard.tsx

│   │   │   │   ├── SectionBar.tsx

│   │   │   │   ├── TabViewer.tsx

│   │   │   │   └── ScoreRing.tsx

│   │   │   ├── gamification/

│   │   │   │   ├── XPBadge.tsx

│   │   │   │   ├── StreakCounter.tsx

│   │   │   │   └── LevelBadge.tsx

│   │   │   └── ui/                 \# Shared primitives (Button, Card, etc.)

│   │   ├── hooks/

│   │   │   ├── useSpotify.ts

│   │   │   ├── useMetronome.ts

│   │   │   ├── useSongDNA.ts

│   │   │   └── useGamification.ts

│   │   ├── stores/

│   │   │   ├── libraryStore.ts

│   │   │   └── streakStore.ts

│   │   └── lib/

│   │       ├── spotify.ts          \# Spotify SDK wrapper

│   │       ├── api.ts              \# Backend client (typed with Hono RPC)

│   │       └── chordData.ts        \# Static chord shape database

│   └── web/                        \# Optional: Next.js web companion (future)

├── packages/

│   ├── db/                         \# Drizzle schema \+ migrations (shared)

│   │   ├── schema.ts

│   │   └── migrations/

│   ├── types/                      \# Shared TypeScript types

│   └── chord-engine/               \# Chord shape computation library

└── services/

    └── api/                        \# Hono backend

        ├── src/

        │   ├── index.ts

        │   ├── routes/

        │   │   ├── songs.ts

        │   │   ├── spotify.ts

        │   │   ├── ai.ts

        │   │   ├── tabs.ts

        │   │   ├── users.ts

        │   │   └── chords.ts

        │   ├── lib/

        │   │   ├── anthropic.ts    \# AI client \+ prompt templates

        │   │   ├── spotify.ts      \# Spotify API client

        │   │   ├── tabParser.ts    \# Tab URL extraction logic

        │   │   └── cache.ts        \# Redis caching helpers

        │   └── middleware/

        │       ├── auth.ts

        │       └── rateLimit.ts

        └── drizzle.config.ts

---

## 4\. Core Features

### 4.1 Song Library

- Search and add songs via Spotify search API (song metadata: title, artist, album, key, BPM, album art)  
- Manual song entry fallback \- add song use AI with websearch to get tabs and song info  
- Song statuses: `discovered` → `learning` → `playable` → `mastered`  
- Section-level mastery tracking (user self-reports, 0–100%)  
- Per-song notes field  
- Sort/filter by status, artist, difficulty, date added

### 4.2 Song DNA (AI-Generated)

Generated once per unique Spotify Track ID and cached. Displayed across three sub-sections:

- **Blueprint**: key, mode, time signature, BPM, song structure map, chord function analysis (I, IV, V, ii etc.)  
- **Fingerprints**: 3–5 distinctive musical techniques with artist context  
- **Connections**: cross-song pattern references ("this I–bVII–IV move also appears in...")

### 4.3 Tab System

See [Section 8](#8-tab-ingestion-strategy) for full strategy. Summary:

- User provides a URL to a tab source  
- Backend fetches, parses, and stores the raw tab text  
- Tab rendered in monospace with section labels  
- Per-section practice mode with loop controls (future: auto-scroll with Spotify playback)

### 4.4 Chord Lab

- Full library of chord shapes: all 12 roots × major, minor, 7th, maj7, min7, sus2, sus4, add9, dim, aug, 6th, 9th \= \~200+ voicings  
- Multiple positions up the neck per chord (CAGED system positions labeled)  
- SVG fretboard diagram rendering via `react-native-svg`  
- Related chords panel: "chords that share this shape"  
- "Songs using this chord" — cross-references the user's library  
- Filter by: root note, chord type, position on neck, difficulty

### 4.5 Metronome

- BPM range: 20–300  
- Tap tempo  
- Time signatures: 4/4, 3/4, 6/8, 5/4, 7/8  
- Subdivisions: quarter, eighth, sixteenth, triplet  
- Visual beat indicator \+ audio tick via `expo-av`  
- Song BPM quick-load from user's library  
- Practice ramp: set target BPM, start at X%, auto-advance X% per N loops

### 4.6 Expand & Evolve (AI Challenges)

5 challenge types generated per song: | Type | Description | |------|-------------| | `key_shift` | Transpose the song, move shapes to new positions | | `looper_layer` | Write a second guitar part to layer over the song | | `solo_builder` | Construct a solo using scales that fit the song's key/mode | | `theory_unlock` | Deep-dive on one theory concept from the song | | `genre_swap` | Approach the progression from another genre's perspective |

Each challenge has: title, description, step-by-step instructions, relevant scale/chord diagrams, XP reward, completion state.

### 4.7 Roadmap (AI-Curated)

- Analyzes user's current library for skill gaps  
- Recommends 5 next songs or scales with reasoning ("Dust in the Wind will build on the fingerpicking you developed in Blackbird")  
- Groups recommendations into skill paths: Fingerpicking, Soloing, Chord Vocabulary, Theory, etc.  
- Refreshes weekly or on demand

---

## 5\. Data Models

// packages/db/schema.ts (Drizzle ORM)

// \--- Users \---

export const users \= pgTable('users', {

  id: uuid('id').primaryKey().defaultRandom(),

  email: text('email').unique().notNull(),

  displayName: text('display\_name'),

  spotifyId: text('spotify\_id').unique(),

  spotifyAccessToken: text('spotify\_access\_token'),   // encrypted

  spotifyRefreshToken: text('spotify\_refresh\_token'), // encrypted

  spotifyTokenExpiresAt: timestamp('spotify\_token\_expires\_at'),

  level: integer('level').default(1),

  totalXp: integer('total\_xp').default(0),

  currentStreak: integer('current\_streak').default(0),

  longestStreak: integer('longest\_streak').default(0),

  lastPracticeDate: date('last\_practice\_date'),

  streakRescueTokens: integer('streak\_rescue\_tokens').default(2),

  weeklyGoalMinutes: integer('weekly\_goal\_minutes').default(30),

  createdAt: timestamp('created\_at').defaultNow(),

});

// \--- Songs (global catalog, shared across users) \---

export const songs \= pgTable('songs', {

  id: uuid('id').primaryKey().defaultRandom(),

  spotifyTrackId: text('spotify\_track\_id').unique(), // null if manually entered

  title: text('title').notNull(),

  artist: text('artist').notNull(),

  album: text('album'),

  albumArtUrl: text('album\_art\_url'),

  key: text('key'),                 // e.g. "G Major", "B Minor"

  mode: text('mode'),               // e.g. "Dorian", "Mixolydian"

  bpm: integer('bpm'),

  timeSignature: text('time\_signature').default('4/4'),

  tuning: text('tuning').default('Standard'),

  durationMs: integer('duration\_ms'),

  genres: text('genres').array(),

  dnaGeneratedAt: timestamp('dna\_generated\_at'),

  dnaBlueprint: jsonb('dna\_blueprint'),    // Song structure, chord functions

  dnaFingerprints: jsonb('dna\_fingerprints'), // Technique list

  dnaConnections: jsonb('dna\_connections'),   // Cross-song references

  dnaChallenges: jsonb('dna\_challenges'),     // Expand & Evolve challenge set

  createdAt: timestamp('created\_at').defaultNow(),

});

// \--- User Song Library (user \<-\> song junction with progress) \---

export const userSongs \= pgTable('user\_songs', {

  id: uuid('id').primaryKey().defaultRandom(),

  userId: uuid('user\_id').references(() \=\> users.id, { onDelete: 'cascade' }),

  songId: uuid('song\_id').references(() \=\> songs.id, { onDelete: 'cascade' }),

  status: text('status', {

    enum: \['discovered', 'learning', 'playable', 'mastered'\]

  }).default('discovered'),

  masteryScore: integer('mastery\_score').default(0),  // 0–100

  totalPracticeMinutes: integer('total\_practice\_minutes').default(0),

  xpEarned: integer('xp\_earned').default(0),

  notes: text('notes'),

  tabUrl: text('tab\_url'),           // User-provided tab URL

  tabContent: text('tab\_content'),   // Extracted tab text (cached)

  tabParsedAt: timestamp('tab\_parsed\_at'),

  tabSource: text('tab\_source'),     // Domain of tab source (e.g. "ultimate-guitar.com")

  sectionProgress: jsonb('section\_progress'), // { "Intro": 85, "Verse": 70, ... }

  completedChallenges: text('completed\_challenges').array().default(\[\]),

  addedAt: timestamp('added\_at').defaultNow(),

  lastPracticedAt: timestamp('last\_practiced\_at'),

}, (t) \=\> ({

  uniq: unique().on(t.userId, t.songId),

}));

// \--- Practice Sessions \---

export const practiceSessions \= pgTable('practice\_sessions', {

  id: uuid('id').primaryKey().defaultRandom(),

  userId: uuid('user\_id').references(() \=\> users.id, { onDelete: 'cascade' }),

  userSongId: uuid('user\_song\_id').references(() \=\> userSongs.id, { onDelete: 'cascade' }),

  durationMinutes: integer('duration\_minutes').notNull(),

  sectionsWorked: text('sections\_worked').array(),

  xpAwarded: integer('xp\_awarded').default(0),

  bpmPracticed: integer('bpm\_practiced'),

  notes: text('notes'),

  sessionDate: date('session\_date').defaultNow(),

  createdAt: timestamp('created\_at').defaultNow(),

});

// \--- Chord Library (static seed data) \---

export const chords \= pgTable('chords', {

  id: uuid('id').primaryKey().defaultRandom(),

  name: text('name').notNull(),       // e.g. "G Major"

  root: text('root').notNull(),       // e.g. "G"

  type: text('type').notNull(),       // e.g. "major", "minor7", "sus4"

  position: text('position').notNull(), // e.g. "open", "barre-5th-fret", "CAGED-C-shape"

  cagedShape: text('caged\_shape'),    // "C", "A", "G", "E", "D"

  fretMin: integer('fret\_min'),       // lowest fret used (for neck position)

  fingers: jsonb('fingers').notNull(), // \[{ string: 6, fret: 3, finger: 3, note: "G" }\]

  barreString: integer('barre\_string'),

  barreFret: integer('barre\_fret'),

  difficulty: integer('difficulty'),  // 1–5

});

// \--- User Roadmap Recommendations \---

export const roadmapRecommendations \= pgTable('roadmap\_recommendations', {

  id: uuid('id').primaryKey().defaultRandom(),

  userId: uuid('user\_id').references(() \=\> users.id, { onDelete: 'cascade' }),

  spotifyTrackId: text('spotify\_track\_id'),

  songTitle: text('song\_title').notNull(),

  artist: text('artist').notNull(),

  reasoning: text('reasoning').notNull(),

  skillPath: text('skill\_path'),      // e.g. "Fingerpicking", "Lead Soloing"

  estimatedDifficulty: integer('estimated\_difficulty'),

  dismissed: boolean('dismissed').default(false),

  generatedAt: timestamp('generated\_at').defaultNow(),

});

---

## 6\. API Design

All routes are prefixed `/api/v1`. Auth via Supabase JWT Bearer token.

### Songs

GET    /songs/search?q=\&limit=          \# Search Spotify catalog

POST   /songs                           \# Add song to global catalog (from Spotify or manual)

GET    /songs/:id                       \# Get song with DNA

POST   /songs/:id/dna/generate          \# Trigger AI DNA generation (async job)

GET    /songs/:id/dna/status            \# Poll DNA generation status

POST   /library                         \# Add song to user's library

GET    /library                         \# Get user's song library

PATCH  /library/:userSongId             \# Update status, mastery, notes

DELETE /library/:userSongId             \# Remove from library

POST   /library/:userSongId/session     \# Log a practice session

GET    /library/:userSongId/sessions    \# Practice history for a song

### Tabs

POST   /tabs/extract                    \# Submit URL → returns jobId

GET    /tabs/extract/:jobId             \# Poll extraction result

PATCH  /library/:userSongId/tab         \# Save extracted tab to user song record

### AI

GET    /ai/roadmap                      \# Get roadmap recommendations (cached 7 days)

POST   /ai/roadmap/refresh              \# Force regenerate roadmap

GET    /ai/insight/weekly               \# Weekly theory summary (cached 7 days)

POST   /ai/challenges/:songId           \# Generate expand challenges for a song

### Chords

GET    /chords                          \# Full chord library (can filter: ?root=G\&type=major)

GET    /chords/:id                      \# Single chord with diagram data

GET    /chords/by-song/:songId          \# Chords used in a specific song

### Spotify

GET    /spotify/auth/url                \# Get OAuth authorization URL

POST   /spotify/auth/callback           \# Exchange code for tokens

GET    /spotify/playlists               \# User's Spotify playlists

GET    /spotify/playlists/:id/tracks    \# Tracks in a playlist

POST   /spotify/playlists/:id/import    \# Add all tracks to user library

### Users

GET    /users/me                        \# Profile \+ gamification state

PATCH  /users/me                        \# Update preferences

POST   /users/me/streak/checkin         \# Log daily practice (awards streak XP)

POST   /users/me/streak/rescue          \# Use a rescue token

GET    /users/me/progress               \# Skill breakdown \+ badge list

---

## 7\. Spotify Integration

### What We Use

| Feature | Spotify API Capability | Notes |
| :---- | :---- | :---- |
| Song search | `GET /search?type=track` | Title, artist, album, BPM, key, album art |
| Playlist import | `GET /playlists/{id}/tracks` | Bulk add songs to library |
| User library sync | `GET /me/tracks` | Import Liked Songs |
| Track metadata | `GET /audio-features/{id}` | BPM (`tempo`), key, mode, time signature, energy |
| Track analysis | `GET /audio-analysis/{id}` | Detailed section/segment breakdown (useful for structure) |
| Now Playing | `GET /me/player/currently-playing` | Optional context awareness |

**Note**: `audio-features` and `audio-analysis` are the critical endpoints — they give us factual BPM, key (0–11 integer \+ mode), time signature, and energy. This data is passed as structured context to the AI for Song DNA generation, dramatically improving accuracy.

### OAuth Flow

Scopes required:

user-read-private

user-read-email

user-library-read

playlist-read-private

user-read-currently-playing

Token storage: encrypted in Supabase `users` table. Refresh handled server-side before each Spotify API call. Never store tokens client-side.

### Key Spotify Mapping

// Spotify audio-features key integer → readable key string

const KEY\_MAP \= \['C','C\#','D','D\#','E','F','F\#','G','G\#','A','A\#','B'\];

const MODE\_MAP \= { 0: 'Minor', 1: 'Major' };

function parseSpotifyKey(key: number, mode: number): string {

  if (key \=== \-1) return 'Unknown';

  return \`${KEY\_MAP\[key\]} ${MODE\_MAP\[mode\]}\`; // e.g. "G Major", "B Minor"

}

### What Spotify Does NOT Give Us

- Album art beyond the provided URL (no hi-res)  
- Chord information (that's AI-generated)  
- Tablature (entirely separate problem — see Section 8\)  
- Audio streaming rights (we do NOT attempt to stream audio)

---

## 8\. Tab Ingestion Strategy

### The Problem

Tabs are legally protected. We cannot scrape, redistribute, or store tabs long-term from major sources like Ultimate Guitar. However, users can **provide their own URL** to a tab they have access to, and we can assist in extracting the text content for their personal use within the app — similar to how a read-later app works (Pocket, Instapaper).

### Recommended Approach: User-Provided URL Extraction

**Flow:**

1. User finds a tab they like (Ultimate Guitar, Songsterr, tabs from a personal site, GitHub, a blog post, etc.)  
2. User pastes the URL into the Fretboard app  
3. Backend fetches the page, extracts tab content, returns it to the user  
4. Tab content stored against the user's `userSongs` record — it belongs to them, not shared

**Implementation:**

// services/api/src/lib/tabParser.ts

import \* as cheerio from 'cheerio';

interface TabExtractionResult {

  success: boolean;

  content?: string;

  source?: string;        // e.g. "ultimate-guitar.com"

  parsedSections?: TabSection\[\];

  error?: string;

  warning?: string;       // e.g. "paywall detected, partial content only"

}

interface TabSection {

  label: string;          // "Intro", "Verse", "Chorus", "Solo"

  startLine: number;

  content: string;

}

// Source-specific extractors — add as you validate each source

const EXTRACTORS: Record\<string, (html: string) \=\> string | null\> \= {

  'ultimate-guitar.com': extractUltimateGuitar,

  'e-chords.com': extractGenericPreTag,

  'chordie.com': extractGenericPreTag,

  // Fallback for unknown sources

  'default': extractGenericPreTag,

};

function extractUltimateGuitar(html: string): string | null {

  const $ \= cheerio.load(html);

  // UG renders tab content in a specific data attribute on page load

  // This requires finding their JSON blob in the page source

  const scriptContent \= $('script').text();

  const match \= scriptContent.match(/"content":"(.\*?)","revision\_id"/s);

  if (match) {

    return match\[1\].replace(/\\\\n/g, '\\n').replace(/\\\\r/g, '').replace(/\\\\\\//g, '/');

  }

  // Fallback: grab any \<pre\> tags

  return extractGenericPreTag(html);

}

function extractGenericPreTag(html: string): string | null {

  const $ \= cheerio.load(html);

  const preContent \= $('pre').first().text();

  return preContent.length \> 50 ? preContent : null;

}

export async function extractTabFromUrl(url: string): Promise\<TabExtractionResult\> {

  const hostname \= new URL(url).hostname.replace('www.', '');

  let html: string;

  try {

    const res \= await fetch(url, {

      headers: {

        'User-Agent': 'Mozilla/5.0 (personal use tab reader)',

        'Accept': 'text/html',

      },

      signal: AbortSignal.timeout(10\_000),

    });

    if (\!res.ok) {

      return { success: false, error: \`HTTP ${res.status}\` };

    }

    html \= await res.text();

  } catch (err) {

    return { success: false, error: 'Failed to fetch URL' };

  }

  const extractor \= EXTRACTORS\[hostname\] ?? EXTRACTORS\['default'\];

  const rawContent \= extractor(html);

  if (\!rawContent) {

    return {

      success: false,

      error: 'Could not extract tab content from this page.',

      warning: 'This site may require login or uses a format we cannot read yet.',

      source: hostname,

    };

  }

  return {

    success: true,

    content: rawContent.trim(),

    source: hostname,

    parsedSections: parseTabSections(rawContent),

  };

}

// Attempts to identify section labels in raw tab text

function parseTabSections(content: string): TabSection\[\] {

  const lines \= content.split('\\n');

  const sections: TabSection\[\] \= \[\];

  const sectionPattern \= /^\\\[?(intro|verse|chorus|bridge|solo|outro|pre-chorus|interlude|riff)\\\]?/i;

  let currentSection: TabSection | null \= null;

  lines.forEach((line, i) \=\> {

    const match \= line.match(sectionPattern);

    if (match) {

      if (currentSection) sections.push(currentSection);

      currentSection \= { label: match\[1\], startLine: i, content: '' };

    } else if (currentSection) {

      currentSection.content \+= line \+ '\\n';

    }

  });

  if (currentSection) sections.push(currentSection);

  return sections;

}

### Honest Limitations & Warnings

- **Ultimate Guitar** requires login for full tabs in many cases; the extractor may get partial content or nothing  
- **Songsterr** uses a canvas/WebGL renderer — text extraction will not work  
- **PDF tabs** from personal sites work if the URL points to a PDF (use `pdfjs-dist` to extract text)  
- We should display a clear message when extraction fails: *"We couldn't read this page automatically. You can paste the tab text directly instead."*  
- Always show users a **"Paste tab text manually"** fallback — this should be the primary reliable path

### Manual Paste as First-Class Feature

Tab Entry Options (in UI):

  ① Paste a URL  →  we try to extract automatically

  ② Paste raw tab text  →  direct input, always works

  ③ Type your own  →  blank editor with tab formatting helpers

### Legal Posture

- Tabs are stored per-user, not in a shared catalog  
- We do not display or share other users' tabs  
- We do not build a searchable tab database  
- When a tab is extracted, we show the source URL and a "View original" link  
- Consider a ToS clause clarifying users are responsible for their own tab sources

---

## 9\. AI Layer

### Claude Integration

// services/api/src/lib/anthropic.ts

import Anthropic from '@anthropic-ai/sdk';

const client \= new Anthropic({ apiKey: process.env.ANTHROPIC\_API\_KEY });

// Song DNA prompt — receives structured Spotify data as factual anchors

export async function generateSongDNA(songContext: SongContext): Promise\<SongDNA\> {

  const prompt \= \`

You are an expert music theorist and guitar educator analyzing songs for a guitar learning app.

SONG DATA (factual, from Spotify):

\- Title: ${songContext.title}

\- Artist: ${songContext.artist}

\- Key: ${songContext.key} (${songContext.mode} mode)

\- BPM: ${songContext.bpm}

\- Time Signature: ${songContext.timeSignature}

\- Energy: ${songContext.energy}/1.0

\- Valence: ${songContext.valence}/1.0

\- Chords in song: ${songContext.chords?.join(', ') ?? 'unknown'}

Generate a Song DNA analysis. Be musically accurate. Do not invent chord names or theory terms not supported by the data above. If uncertain about something, say so rather than speculate.

Return ONLY valid JSON in this exact structure:

{

  "blueprint": {

    "keyExplained": "Plain-English explanation of the key and why chords work together",

    "structure": \["Intro", "Verse", "Chorus", ...\],

    "chordFunctions": { "G": "I (tonic)", "Em": "vi (relative minor)", ... },

    "moodAnalysis": "2-3 sentences on the emotional character and how the music creates it"

  },

  "fingerprints": \[

    {

      "technique": "Name of technique",

      "description": "What it is and how it appears in this specific song",

      "artistContext": "How this artist uses it across their catalog or where they learned it"

    }

  \],

  "connections": \[

    {

      "description": "Cross-song pattern reference",

      "songs": \["Song Title — Artist"\]

    }

  \]

}

\`;

  const response \= await client.messages.create({

    model: 'claude-sonnet-4-20250514',

    max\_tokens: 1500,

    messages: \[{ role: 'user', content: prompt }\],

  });

  const text \= response.content\[0\].type \=== 'text' ? response.content\[0\].text : '';

  return JSON.parse(text.replace(/\`\`\`json|\`\`\`/g, '').trim());

}

// Expand & Evolve challenges

export async function generateChallenges(songContext: SongContext, userLevel: number): Promise\<Challenge\[\]\> {

  // Similar structure — returns array of 5 challenges

  // Difficulty calibrated to userLevel parameter

}

// Weekly AI insight — summarizes theory concepts encountered this week

export async function generateWeeklyInsight(recentSongs: SongContext\[\], userStats: UserStats): Promise\<string\> {

  // Takes last 7 days of practice, identifies recurring theory concepts

}

// Roadmap — recommends next 5 songs

export async function generateRoadmap(library: SongContext\[\], skillGaps: SkillGap\[\]): Promise\<RoadmapItem\[\]\> {

  // Analyzes library patterns, generates targeted next-song recommendations

}

### Caching Strategy

// Cache key: song DNA cached by Spotify Track ID globally (not per user)

const DNA\_CACHE\_KEY \= (spotifyId: string) \=\> \`dna:${spotifyId}\`;

const DNA\_TTL \= 60 \* 60 \* 24 \* 90; // 90 days

// Cache key: roadmap cached per user, refreshed weekly

const ROADMAP\_CACHE\_KEY \= (userId: string) \=\> \`roadmap:${userId}\`;

const ROADMAP\_TTL \= 60 \* 60 \* 24 \* 7; // 7 days

// Weekly insight cached per user

const INSIGHT\_CACHE\_KEY \= (userId: string) \=\> \`insight:${userId}\`;

const INSIGHT\_TTL \= 60 \* 60 \* 24 \* 7;

### Estimated AI Costs

| Operation | Tokens (in/out) | Cost/call | Monthly @ 100 DAU |
| :---- | :---- | :---- | :---- |
| Song DNA | \~800 in / \~1200 out | \~$0.022 | \~$22 (generate once, cache) |
| Expand Challenges | \~600 in / \~1000 out | \~$0.017 | \~$17 (once per song) |
| Weekly Insight | \~500 in / \~400 out | \~$0.008 | \~$24 (weekly per user) |
| Roadmap | \~700 in / \~500 out | \~$0.010 | \~$30 (weekly per user) |
| **Total** |  |  | **\~$93/month** |

With caching: DNA and Challenges are generated **once per unique song globally**, not per user. At 100 DAU sharing a library of \~500 songs, the DNA cost is effectively a one-time \~$11 seed cost, not ongoing.

---

## 10\. Gamification System

### XP Awards

| Action | XP |
| :---- | :---- |
| Add a song to library | 10 |
| Practice session logged (any duration) | 20 |
| Practice session ≥30 min | 50 |
| Section mastery 100% | 30 per section |
| Song status upgrade | 75 |
| Song mastered | 200 |
| Complete an Expand challenge | 100–250 (varies by type) |
| Daily streak maintained | 15 × streak\_multiplier |
| Weekly goal reached | 100 |

### Level Thresholds

Level 1–5:     Open Chorder       (0–2,499 XP)

Level 6–10:    Rhythm Journeyman  (2,500–7,499 XP)

Level 11–20:   Chord Architect    (7,500–19,999 XP)

Level 21–35:   Lead Explorer      (20,000–49,999 XP)

Level 36–50:   Fretboard Sage     (50,000–99,999 XP)

Level 51+:     Tone Chaser        (100,000+ XP)

### Streak System

- Streak increments when user logs any practice on a calendar day  
- **Rescue Tokens**: each user starts with 2, earns 1 per 30-day milestone. Using a token saves a streak when a day is missed (still must practice the next day)  
- Streak multiplier on daily XP: 1.0× (days 1–6), 1.25× (7–13), 1.5× (14–29), 2.0× (30+)

### Badges (Unlockable)

| Badge | Condition |
| :---- | :---- |
| 🎸 First Song | Add first song |
| 🔥 On Fire | 7-day streak |
| 💎 Devoted | 30-day streak |
| 🎯 Sharpshooter | 100% a section |
| 🏆 Mastered | First song mastered |
| 🌱 Theory Unlocked | Complete first theory challenge |
| ⬡ Chord Explorer | View 25+ different chord shapes |
| 🎵 Genre Hopper | Master songs from 3+ genres |
| 🧬 DNA Reader | View Song DNA for 10 songs |
| 🗺️ Road Warrior | Accept 5 roadmap recommendations |

### Song Mastery Score Algorithm

function calculateMasteryScore(userSong: UserSong): number {

  const sectionScores \= Object.values(userSong.sectionProgress ?? {});

  const avgSection \= sectionScores.length

    ? sectionScores.reduce((a, b) \=\> a \+ b, 0\) / sectionScores.length

    : 0;

  const challengeBonus \= (userSong.completedChallenges?.length ?? 0\) \* 4; // up to \~20 pts

  const practiceBonus \= Math.min(userSong.totalPracticeMinutes / 10, 20); // cap at 20 pts

  return Math.min(Math.round(avgSection \* 0.6 \+ challengeBonus \+ practiceBonus), 100);

}

---

## 11\. External Services & Env Vars

\# .env.example

\# Supabase

SUPABASE\_URL=https://your-project.supabase.co

SUPABASE\_ANON\_KEY=

SUPABASE\_SERVICE\_ROLE\_KEY=   \# backend only, never expose to client

\# Anthropic

ANTHROPIC\_API\_KEY=

\# Spotify

SPOTIFY\_CLIENT\_ID=

SPOTIFY\_CLIENT\_SECRET=

SPOTIFY\_REDIRECT\_URI=fretboard://auth/spotify-callback  \# deep link for mobile

\# Redis (Upstash)

UPSTASH\_REDIS\_REST\_URL=

UPSTASH\_REDIS\_REST\_TOKEN=

\# Backend

API\_BASE\_URL=https://api.fretboard.app

JWT\_SECRET=

\# Encryption (for Spotify tokens at rest)

ENCRYPTION\_KEY=  \# 32-byte hex string

\# Expo (mobile)

EXPO\_PUBLIC\_API\_BASE\_URL=https://api.fretboard.app

EXPO\_PUBLIC\_SUPABASE\_URL=

EXPO\_PUBLIC\_SUPABASE\_ANON\_KEY=

### Service Accounts Setup Checklist

- [ ] **Spotify Developer Dashboard**: Create app, add redirect URI, request `audio-features` scope access (now requires quota extension request for new apps)  
- [ ] **Anthropic Console**: Create API key, set spend limit  
- [ ] **Supabase**: Create project, enable Auth, set up Row Level Security policies  
- [ ] **Upstash**: Create Redis database (free tier is sufficient for early stage)  
- [ ] **Railway or Fly.io**: Deploy backend service  
- [ ] **Expo EAS**: Configure build profiles for iOS/Android  
- [ ] **Apple Developer**: $99/year — required for TestFlight and App Store  
- [ ] **Google Play Console**: $25 one-time — required for Android distribution

⚠️ **Spotify Audio Features Note**: As of 2024, Spotify restricted `audio-features` and `audio-analysis` endpoints for new API applications. You must submit a quota extension request explaining your use case. Frame it as: *"We use audio features (BPM, key, mode) to provide music theory education context to users about songs in their personal library."* Approval typically takes 1–2 weeks.

---

## 12\. Infrastructure & Costs

### Monthly Cost Estimate (0 → 500 users)

| Service | Free Tier | Paid Tier | Notes |
| :---- | :---- | :---- | :---- |
| Supabase | 500MB DB, 50K auth users | $25/mo (Pro) | Free tier sufficient to \~1K users |
| Railway (API) | $5 credit/mo | \~$20/mo | 512MB RAM instance |
| Upstash Redis | 10K commands/day | \~$10/mo | Generous free tier |
| Expo EAS | Limited builds | $99/mo (Production) | Free for early dev |
| Anthropic | — | \~$50–100/mo | See AI cost table above |
| Apple Dev | — | $99/yr | Required |
| Google Play | — | $25 one-time | Required |
| **Total** | **\~$0** | **\~$250/mo** | At \~500 DAU |

### At 5,000 DAU

- Supabase: \~$25–100/mo (depends on compute)  
- Railway: \~$50/mo (scale up)  
- Anthropic: \~$150/mo (caching keeps this linear, not exponential)  
- **Total: \~$350–500/mo**

---

## 13\. Development Phases

### Phase 1 — Core Loop (6–8 weeks)

**Goal**: Shippable prototype on TestFlight that delivers clear value

- [ ] Expo project setup, navigation, NativeWind theming  
- [ ] Supabase auth (email \+ Spotify OAuth)  
- [ ] Hono backend scaffold, DB schema, migrations  
- [ ] Song search via Spotify API \+ manual entry  
- [ ] Song library CRUD with status tracking  
- [ ] Song DNA generation via Claude (with Redis caching)  
- [ ] Chord lab — 50 most common chords, SVG diagrams  
- [ ] Metronome (BPM control, tap tempo, audio tick)  
- [ ] Basic XP system \+ streak counter  
- [ ] Practice session logging

### Phase 2 — Tab System \+ Gamification (4–6 weeks)

- [ ] Tab URL extraction flow \+ manual paste fallback  
- [ ] Tab viewer (monospace, section-labeled)  
- [ ] Section mastery tracking UI  
- [ ] Expand & Evolve challenges (AI-generated, displayed)  
- [ ] Full badge system  
- [ ] Level system with tier names  
- [ ] Progress screen (skill breakdown, badge wall)  
- [ ] Weekly AI insight

### Phase 3 — Roadmap \+ Spotify Depth (4 weeks)

- [ ] AI Roadmap generation \+ display  
- [ ] Spotify playlist import (bulk add songs)  
- [ ] Playlist completion % tracking  
- [ ] "Songify My Library" — scan Liked Songs, rank by learnability  
- [ ] Song BPM quick-load in metronome  
- [ ] Chord Lab: CAGED positions, full 200+ chord shape library

### Phase 4 — Polish \+ App Store (3–4 weeks)

- [ ] Onboarding flow (skill self-assessment, genre preferences)  
- [ ] Push notifications (streak reminders, weekly insight)  
- [ ] Haptic feedback throughout  
- [ ] Accessibility pass  
- [ ] App Store assets, screenshots, description  
- [ ] App Store submission (iOS) \+ Google Play submission

---

## 14\. Key Decisions & Trade-offs

### Why Hono over Express/Next.js API routes?

Hono's TypeScript support and Hono RPC (typed client) means the mobile app can call backend endpoints with full type safety without a separate codegen step. Lighter than Fastify, more structured than Express.

### Why Drizzle over Prisma?

Drizzle's SQL-first philosophy works better with Supabase's Postgres features (RLS, jsonb, arrays). Prisma's abstractions sometimes fight against raw Postgres features we want to use.

### Tab URL extraction vs. dedicated tab database

A dedicated tab database requires licensing deals ($$$$) or legal exposure. URL extraction scoped to personal use is defensible and puts responsibility on the user — the same model used by Pocket, Instapaper, and read-later apps. The honest limitation: it will be flaky on some sources. The **manual paste fallback is the true reliable path** and should be designed as first-class, not a fallback.

### Why not build a web app first?

The metronome and tab practice use cases are inherently mobile — you're on your guitar, not at a desk. The chord diagram interaction, audio feedback, and daily habit loop all work better as a native mobile experience. A web companion (for laptop-based practice sessions) is a Phase 5 consideration.

### Spotify audio features quota issue

Spotify's new developer policy makes `audio-features` harder to access. **Mitigation**: The app still works without it — we just ask Claude to estimate key/BPM from title and artist name, or let the user input manually. Spotify audio features improve DNA accuracy but are not required for MVP.

### AI accuracy risk

Claude can hallucinate chord names or theory terms. **Mitigation**: Always pass structured Spotify data (key integer, mode, BPM) as factual anchors in the prompt. Instruct the model not to speculate beyond the data. Consider adding a user "flag inaccuracy" button on Song DNA that feeds into a correction queue.  
