import { supabase } from './supabase';

const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';

async function getAuthHeader(): Promise<HeadersInit> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const authHeader = await getAuthHeader();
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader,
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error: string }).error ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// Spotify
export const spotifyApi = {
  search: (q: string) =>
    request<{ tracks: SpotifyTrackResult[] }>(`/spotify/search?q=${encodeURIComponent(q)}`),
};

// Songs
export const songsApi = {
  add: (body: { spotifyTrackId?: string; title?: string; artist?: string }) =>
    request<{ song: Song }>('/songs', { method: 'POST', body: JSON.stringify(body) }),
  get: (id: string) => request<{ song: Song }>(`/songs/${id}`),
  generateDna: (id: string) => request<SongDnaResult>(`/songs/${id}/dna/generate`, { method: 'POST' }),
  dnaStatus: (id: string) => request<{ ready: boolean }>(`/songs/${id}/dna/status`),
};

// Library
export const libraryApi = {
  list: () => request<{ library: LibraryEntry[] }>('/library'),
  add: (songId: string) =>
    request<{ userSong: UserSong }>('/library', { method: 'POST', body: JSON.stringify({ songId }) }),
  update: (userSongId: string, body: Partial<UserSongUpdate>) =>
    request<{ userSong: UserSong }>(`/library/${userSongId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (userSongId: string) =>
    request<{ ok: boolean }>(`/library/${userSongId}`, { method: 'DELETE' }),
  logSession: (userSongId: string, body: SessionInput) =>
    request<{ session: Session; xpAwarded: number }>(`/library/${userSongId}/session`, { method: 'POST', body: JSON.stringify(body) }),
  getSessions: (userSongId: string) =>
    request<{ sessions: Session[] }>(`/library/${userSongId}/sessions`),
  saveTab: (userSongId: string, content: string, source?: string) =>
    request<{ tabContent: string; tabSource: string }>(`/library/${userSongId}/tab`, { method: 'POST', body: JSON.stringify({ content, source }) }),
  importTab: (userSongId: string, url: string) =>
    request<{ tabContent: string; tabSource: string }>(`/library/${userSongId}/tab/import`, { method: 'POST', body: JSON.stringify({ url }) }),
};

// Chords
export const chordsApi = {
  list: (params?: { root?: string; type?: string }) => {
    const filtered = Object.fromEntries(
      Object.entries(params ?? {}).filter(([, v]) => v != null && v !== 'undefined')
    );
    const q = new URLSearchParams(filtered).toString();
    return request<{ chords: ChordShape[] }>(`/chords${q ? `?${q}` : ''}`);
  },
  get: (id: string) => request<{ chord: ChordShape }>(`/chords/${id}`),
};

// Users
export const usersApi = {
  me: () => request<{ user: UserProfile }>('/users/me'),
  update: (body: { displayName?: string; weeklyGoalMinutes?: number }) =>
    request<{ user: UserProfile }>('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
  rescueStreak: () =>
    request<{ ok: boolean; rescueTokensRemaining: number }>('/users/me/streak/rescue', { method: 'POST' }),
};

// Types
export interface SpotifyTrackResult {
  spotifyTrackId: string;
  title: string;
  artist: string;
  album: string;
  albumArtUrl: string;
  durationMs: number;
}

export interface Song {
  id: string;
  spotifyTrackId?: string;
  title: string;
  artist: string;
  album?: string;
  albumArtUrl?: string;
  key?: string;
  bpm?: number;
  timeSignature?: string;
  dnaGeneratedAt?: string;
  dnaBlueprint?: object;
  dnaFingerprints?: object;
  dnaConnections?: object;
}

export interface UserSong {
  id: string;
  userId: string;
  songId: string;
  status: 'discovered' | 'learning' | 'playable' | 'mastered';
  masteryScore: number;
  totalPracticeMinutes: number;
  xpEarned: number;
  notes?: string;
  sectionProgress?: Record<string, number>;
  completedChallenges?: string[];
  tabContent?: string | null;
  tabUrl?: string | null;
  tabSource?: string | null;
  addedAt: string;
  lastPracticedAt?: string;
}

export interface LibraryEntry {
  user_songs: UserSong;
  songs: Song;
}

export interface UserSongUpdate {
  status?: UserSong['status'];
  notes?: string;
  sectionProgress?: Record<string, number>;
}

export interface SessionInput {
  durationMinutes: number;
  sectionsWorked?: string[];
  bpmPracticed?: number;
  notes?: string;
}

export interface Session {
  id: string;
  durationMinutes: number;
  xpAwarded: number;
  sessionDate: string;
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

export interface ChordFinger {
  string: number;
  fret: number;
  finger: number;
  note: string;
}

export interface SongDnaResult {
  cached: boolean;
  blueprint?: object;
  fingerprints?: object[];
  connections?: object[];
}

export interface UserProfile {
  id: string;
  email: string;
  displayName?: string;
  level: number;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  streakRescueTokens: number;
  weeklyGoalMinutes: number;
}
