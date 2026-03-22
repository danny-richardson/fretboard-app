import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  date,
  boolean,
  jsonb,
  unique,
} from 'drizzle-orm/pg-core';

// --- Users ---
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique().notNull(),
  displayName: text('display_name'),
  spotifyId: text('spotify_id').unique(),
  spotifyAccessToken: text('spotify_access_token'),   // encrypted
  spotifyRefreshToken: text('spotify_refresh_token'), // encrypted
  spotifyTokenExpiresAt: timestamp('spotify_token_expires_at'),
  level: integer('level').default(1),
  totalXp: integer('total_xp').default(0),
  currentStreak: integer('current_streak').default(0),
  longestStreak: integer('longest_streak').default(0),
  lastPracticeDate: date('last_practice_date'),
  streakRescueTokens: integer('streak_rescue_tokens').default(2),
  weeklyGoalMinutes: integer('weekly_goal_minutes').default(30),
  createdAt: timestamp('created_at').defaultNow(),
});

// --- Songs (global catalog, shared across users) ---
export const songs = pgTable('songs', {
  id: uuid('id').primaryKey().defaultRandom(),
  spotifyTrackId: text('spotify_track_id').unique(), // null if manually entered
  title: text('title').notNull(),
  artist: text('artist').notNull(),
  album: text('album'),
  albumArtUrl: text('album_art_url'),
  key: text('key'),                 // e.g. "G Major", "B Minor"
  mode: text('mode'),               // e.g. "Dorian", "Mixolydian"
  bpm: integer('bpm'),
  timeSignature: text('time_signature').default('4/4'),
  tuning: text('tuning').default('Standard'),
  durationMs: integer('duration_ms'),
  genres: text('genres').array(),
  dnaGeneratedAt: timestamp('dna_generated_at'),
  dnaBlueprint: jsonb('dna_blueprint'),
  dnaFingerprints: jsonb('dna_fingerprints'),
  dnaConnections: jsonb('dna_connections'),
  dnaChallenges: jsonb('dna_challenges'),
  createdAt: timestamp('created_at').defaultNow(),
});

// --- User Song Library ---
export const userSongs = pgTable('user_songs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  songId: uuid('song_id').references(() => songs.id, { onDelete: 'cascade' }),
  status: text('status', {
    enum: ['discovered', 'learning', 'playable', 'mastered'],
  }).default('discovered'),
  masteryScore: integer('mastery_score').default(0),
  totalPracticeMinutes: integer('total_practice_minutes').default(0),
  xpEarned: integer('xp_earned').default(0),
  notes: text('notes'),
  tabUrl: text('tab_url'),
  tabContent: text('tab_content'),
  tabParsedAt: timestamp('tab_parsed_at'),
  tabSource: text('tab_source'),
  sectionProgress: jsonb('section_progress'),
  completedChallenges: text('completed_challenges').array().default([]),
  addedAt: timestamp('added_at').defaultNow(),
  lastPracticedAt: timestamp('last_practiced_at'),
}, (t) => ({
  uniq: unique().on(t.userId, t.songId),
}));

// --- Practice Sessions ---
export const practiceSessions = pgTable('practice_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  userSongId: uuid('user_song_id').references(() => userSongs.id, { onDelete: 'cascade' }),
  durationMinutes: integer('duration_minutes').notNull(),
  sectionsWorked: text('sections_worked').array(),
  xpAwarded: integer('xp_awarded').default(0),
  bpmPracticed: integer('bpm_practiced'),
  notes: text('notes'),
  sessionDate: date('session_date').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
});

// --- Chord Library (static seed data) ---
export const chords = pgTable('chords', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),       // e.g. "G Major"
  root: text('root').notNull(),       // e.g. "G"
  type: text('type').notNull(),       // e.g. "major", "minor7", "sus4"
  position: text('position').notNull(), // e.g. "open", "barre-5th-fret"
  cagedShape: text('caged_shape'),    // "C", "A", "G", "E", "D"
  fretMin: integer('fret_min'),
  fingers: jsonb('fingers').notNull(), // [{ string: 6, fret: 3, finger: 3, note: "G" }]
  barreString: integer('barre_string'),
  barreFret: integer('barre_fret'),
  difficulty: integer('difficulty'),  // 1–5
});

// --- User Roadmap Recommendations ---
export const roadmapRecommendations = pgTable('roadmap_recommendations', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  spotifyTrackId: text('spotify_track_id'),
  songTitle: text('song_title').notNull(),
  artist: text('artist').notNull(),
  reasoning: text('reasoning').notNull(),
  skillPath: text('skill_path'),
  estimatedDifficulty: integer('estimated_difficulty'),
  dismissed: boolean('dismissed').default(false),
  generatedAt: timestamp('generated_at').defaultNow(),
});
