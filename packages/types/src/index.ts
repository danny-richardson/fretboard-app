// Song status lifecycle
export type SongStatus = 'discovered' | 'learning' | 'playable' | 'mastered';

// Spotify track metadata
export interface SpotifyTrack {
  spotifyTrackId: string;
  title: string;
  artist: string;
  album: string;
  albumArtUrl: string;
  durationMs: number;
  bpm?: number;
  key?: string;
  mode?: string;
  timeSignature?: string;
}

// Song DNA (AI-generated)
export interface SongBlueprint {
  keyExplained: string;
  structure: string[];
  chordFunctions: Record<string, string>;
  moodAnalysis: string;
}

export interface SongFingerprint {
  technique: string;
  description: string;
  artistContext: string;
}

export interface SongConnection {
  description: string;
  songs: string[];
}

export interface SongDNA {
  blueprint: SongBlueprint;
  fingerprints: SongFingerprint[];
  connections: SongConnection[];
}

// Chord diagram data
export interface ChordFinger {
  string: number; // 1 (high e) – 6 (low E)
  fret: number;   // 0 = open, -1 = muted
  finger: number; // 1–4, 0 = open/muted
  note: string;
}

export interface ChordShape {
  id: string;
  name: string;
  root: string;
  type: string;
  position: string;
  cagedShape?: string;
  fretMin?: number;
  fingers: ChordFinger[];
  barreString?: number;
  barreFret?: number;
  difficulty?: number;
}

// Practice session
export interface PracticeSessionInput {
  userSongId: string;
  durationMinutes: number;
  sectionsWorked?: string[];
  bpmPracticed?: number;
  notes?: string;
}

// Gamification
export type BadgeId =
  | 'first_song'
  | 'on_fire'
  | 'devoted'
  | 'sharpshooter'
  | 'mastered'
  | 'theory_unlocked'
  | 'chord_explorer'
  | 'genre_hopper'
  | 'dna_reader'
  | 'road_warrior';

export interface UserProgress {
  level: number;
  totalXp: number;
  xpToNextLevel: number;
  currentStreak: number;
  longestStreak: number;
  streakRescueTokens: number;
  badges: BadgeId[];
}
